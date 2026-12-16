// backend/src/services/intelligence/intelligence.worker.ts
// MediVault AI — Subprocess Manager for Local Document Intelligence Python Worker
// Enforces shell: false, timeout cancellation, and Windows process tree termination.

import { spawn, execFile } from 'child_process';
import path from 'path';
import fs from 'fs';
import { logger } from '../../utils/logger';
import { AppError } from '../../utils/appError';

export interface WorkerInputOptions {
  maxPages?: number;
  ocrDpi?: number;
  timeoutMs?: number;
}

export interface WorkerInputRequest {
  protocolVersion: string;
  documentId: string;
  mimeType: string;
  fileBase64: string;
  options?: WorkerInputOptions;
}

export interface WorkerOutputResponse {
  protocolVersion: string;
  documentId: string;
  status: 'SUCCESS' | 'FAILED' | 'UNSUPPORTED_FORMAT';
  engine: string;
  errorMessage?: string;
  executionMetrics?: {
    totalPages: number;
    pagesProcessed: number;
    routingDecision: string[];
    extractionDurationMs: number;
    peakMemoryMb: number;
  };
  data?: Record<string, unknown>;
}

export class IntelligenceWorkerManager {
  private readonly pythonExecutablePath: string;
  private readonly workerScriptPath: string;
  private readonly defaultTimeoutMs: number = 60000; // 60-second limit

  constructor() {
    const projectRoot = path.resolve(__dirname, '../../../../');
    const venvWindows = path.join(
      projectRoot,
      'research/document-intelligence/.venv/Scripts/python.exe'
    );
    const venvUnix = path.join(projectRoot, 'research/document-intelligence/.venv/bin/python');

    if (fs.existsSync(venvWindows)) {
      this.pythonExecutablePath = venvWindows;
    } else if (fs.existsSync(venvUnix)) {
      this.pythonExecutablePath = venvUnix;
    } else {
      this.pythonExecutablePath = process.platform === 'win32' ? 'python' : 'python3';
    }

    this.workerScriptPath = path.join(projectRoot, 'research/document-intelligence/worker/main.py');
  }

  /**
   * Spawns worker subprocess, pipes payload to stdin, collects stdout JSON,
   * handles timeout and process tree killing.
   */
  async execute(request: WorkerInputRequest): Promise<WorkerOutputResponse> {
    const timeoutMs = request.options?.timeoutMs || this.defaultTimeoutMs;
    const inputJson = JSON.stringify(request);

    return new Promise<WorkerOutputResponse>((resolve, reject) => {
      let isTimedOut = false;
      let stdoutData = '';
      let stderrData = '';

      logger.info(
        `[IntelligenceWorker] Spawning worker: ${this.pythonExecutablePath} on doc=${request.documentId}`
      );

      // Spawn worker safely without shell
      const child = spawn(this.pythonExecutablePath, [this.workerScriptPath], {
        shell: false,
        env: {
          ...process.env,
          PYTHONUNBUFFERED: '1',
          PYTHONIOENCODING: 'utf-8',
        },
      });

      // Timer for bounded execution
      const timer = setTimeout(() => {
        isTimedOut = true;
        logger.error(
          `[IntelligenceWorker] Execution timeout (${timeoutMs}ms) for doc=${request.documentId}`
        );
        this.terminateProcessTree(child.pid);
        reject(
          new AppError(
            `Document processing timed out after ${Math.round(timeoutMs / 1000)} seconds`,
            504,
            'WORKER_TIMEOUT'
          )
        );
      }, timeoutMs);

      // Collect standard streams
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk) => {
        stdoutData += chunk;
      });

      child.stderr.setEncoding('utf8');
      child.stderr.on('data', (chunk) => {
        stderrData += chunk;
      });

      child.on('error', (err) => {
        clearTimeout(timer);
        logger.error(`[IntelligenceWorker] Failed to spawn worker: ${err.message}`);
        reject(
          new AppError(
            `Failed to start local document processing engine: ${err.message}`,
            500,
            'WORKER_SPAWN_ERROR'
          )
        );
      });

      child.on('close', (exitCode) => {
        clearTimeout(timer);
        if (isTimedOut) return;

        if (stderrData.trim()) {
          logger.info(`[IntelligenceWorker stderr] ${stderrData.trim()}`);
        }

        if (!stdoutData.trim()) {
          logger.error(
            `[IntelligenceWorker] No output received from worker. Exit code: ${exitCode}`
          );
          return reject(
            new AppError(
              'Document extraction engine produced no output.',
              500,
              'WORKER_EMPTY_OUTPUT'
            )
          );
        }

        try {
          const parsed = JSON.parse(stdoutData.trim()) as WorkerOutputResponse;
          resolve(parsed);
        } catch (_parseErr) {
          logger.error(`[IntelligenceWorker] Output JSON parse failure: ${stdoutData}`);
          reject(
            new AppError(
              'Document extraction engine returned invalid structured response.',
              500,
              'WORKER_INVALID_OUTPUT'
            )
          );
        }
      });

      // Pipe input to child stdin and close stream
      child.stdin.setDefaultEncoding('utf8');
      child.stdin.write(inputJson);
      child.stdin.end();
    });
  }

  /**
   * Terminate child process and all descendants.
   * On Windows, uses taskkill /F /T /PID to prevent orphan Python/ONNX workers.
   */
  private terminateProcessTree(pid: number | undefined): void {
    if (!pid) return;

    if (process.platform === 'win32') {
      execFile('taskkill', ['/F', '/T', '/PID', pid.toString()], (err) => {
        if (err) {
          logger.warn(`[IntelligenceWorker] Failed to taskkill PID ${pid}: ${err.message}`);
        } else {
          logger.info(`[IntelligenceWorker] Successfully terminated process tree for PID ${pid}`);
        }
      });
    } else {
      try {
        process.kill(-pid, 'SIGKILL');
      } catch (err: unknown) {
        logger.warn(`[IntelligenceWorker] Failed to kill PID ${pid}: ${(err as Error).message}`);
      }
    }
  }
}

export const intelligenceWorkerManager = new IntelligenceWorkerManager();
