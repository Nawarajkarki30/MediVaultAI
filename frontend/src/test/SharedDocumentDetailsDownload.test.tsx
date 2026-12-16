// @vitest-environment jsdom
// frontend/src/test/SharedDocumentDetailsDownload.test.tsx
// MediVault AI — Screen 06 Checkpoint 4: Document Details & Authorized File Downloads Test Suite
// Verifies all 20 required scenarios: live metadata revalidation, VIEW_ONLY honesty, VIEW_AND_DOWNLOAD execution,
// duplicate-click prevention, URL.revokeObjectURL cleanup, 401/403/404 stale-data clearing, WCAG 2.2 AA focus trap
// and focus restoration, long-filename wrapping, and English/Nepali localization.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { SharedWithMePage } from '../pages/family/SharedWithMePage';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { SafeUser } from '../types/auth';
import { familySharingApi } from '../services/familySharing.api';
import { SharedDocumentDetailMetadata } from '../types/sharedWithMe';
import { DEMO_SHARED_DOCUMENTS_RESPONSE } from '../data/demoSharedWithMe';

// Polyfill ResizeObserver for jsdom
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Polyfill window.scrollTo
window.scrollTo = vi.fn();

const mockRecipientUser: SafeUser = {
  id: 'usr-recipient-rita',
  fullName: 'Rita Poudel',
  email: 'rita.poudel@medivault.ai',
  role: 'PATIENT',
  emailVerified: true,
  emailVerifiedAt: '2026-11-01T00:00:00.000Z',
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
};

const createMockAuthContext = (overrides?: Partial<AuthContextType>): AuthContextType => ({
  user: mockRecipientUser,
  isAuthenticated: true,
  isLoading: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refreshUser: vi.fn(),
  ...overrides,
});

const inDaysIso = (d: number) => new Date(Date.now() + d * 24 * 60 * 60 * 1000).toISOString();

const mockViewOnlyDetail: SharedDocumentDetailMetadata = {
  id: 'doc-shared-001',
  title: 'CBC Lab Report',
  originalFileName: 'CBC_CompleteBloodCount_Oct2026.pdf',
  mimeType: 'application/pdf',
  category: 'LABORATORY_REPORT',
  fileSize: 1258291,
  documentDate: '2026-10-15T00:00:00.000Z',
  createdAt: '2026-10-20T00:00:00.000Z',
  permissionLevel: 'VIEW_ONLY',
  grantExpiresAt: inDaysIso(24),
  patientName: 'Suman Poudel',
  grantId: 'grant-cbc-01',
  relationship: 'Father',
  effectivePermission: 'VIEW_ONLY',
  effectiveStatus: 'ACTIVE',
  canDownload: false,
  metadataExpiresAt: inDaysIso(24),
  downloadExpiresAt: null,
  nextPermissionTransition: {
    transitionTo: 'EXPIRED',
    transitionAt: inDaysIso(24),
  },
};

const mockDownloadDetail: SharedDocumentDetailMetadata = {
  id: 'doc-shared-002',
  title: 'Chest X-Ray (PA View)',
  originalFileName: 'Chest_XRay_PA_Nov2026.pdf',
  mimeType: 'application/pdf',
  category: 'IMAGING_REPORT',
  fileSize: 2936012,
  documentDate: '2026-10-28T00:00:00.000Z',
  createdAt: '2026-10-29T00:00:00.000Z',
  permissionLevel: 'VIEW_AND_DOWNLOAD',
  grantExpiresAt: inDaysIso(24),
  patientName: 'Suman Poudel',
  grantId: 'grant-xray-01',
  relationship: 'Father',
  effectivePermission: 'VIEW_AND_DOWNLOAD',
  effectiveStatus: 'ACTIVE',
  canDownload: true,
  metadataExpiresAt: inDaysIso(24),
  downloadExpiresAt: inDaysIso(24),
  nextPermissionTransition: {
    transitionTo: 'EXPIRED',
    transitionAt: inDaysIso(24),
  },
};

describe('Screen 06 Checkpoint 4 — Document Details & Authorized File Downloads', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  const renderWorkspace = (authValue = createMockAuthContext()) => {
    return render(
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={['/family/shared-with-me']}>
          <Routes>
            <Route path="/family/shared-with-me" element={<SharedWithMePage />} />
            <Route path="/auth/login" element={<div data-testid="login-page">Login Page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );
  };

  // Scenario 01: Clicking View Details opens the document-detail view
  it('01. opens the accessible Document Details modal and revalidates metadata when clicking View Details', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    const metaSpy = vi
      .spyOn(familySharingApi, 'getSharedDocumentMetadata')
      .mockResolvedValueOnce({ success: true, document: mockViewOnlyDetail });

    renderWorkspace();

    const viewDetailsBtn = await screen.findByRole('button', {
      name: /View details for CBC Lab Report/i,
    });
    fireEvent.click(viewDetailsBtn);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(metaSpy).toHaveBeenCalledWith('doc-shared-001');
  });

  // Scenario 02: Document title, category, size, sharing member, relationship, permission, status, and expiration render accurately
  it('02. renders document title, category, size, sharing member, relationship, permission, status, and expiration accurately', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockViewOnlyDetail,
    });

    renderWorkspace();

    const viewDetailsBtn = await screen.findByRole('button', {
      name: /View details for CBC Lab Report/i,
    });
    fireEvent.click(viewDetailsBtn);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('CBC Lab Report')).toBeInTheDocument();
    expect(within(dialog).getByText('CBC_CompleteBloodCount_Oct2026.pdf')).toBeInTheDocument();
    expect(within(dialog).getByText('Lab Report')).toBeInTheDocument();
    expect(within(dialog).getByText('1.2 MB')).toBeInTheDocument();
    expect(within(dialog).getByText('Suman Poudel')).toBeInTheDocument();
    expect(within(dialog).getByText('Father')).toBeInTheDocument();
    expect(within(dialog).getByText('Active')).toBeInTheDocument();
    expect(within(dialog).getByTestId('detail-permission-badge')).toHaveTextContent('View Only');
    expect(within(dialog).getByText(/Expires in 24 days/i)).toBeInTheDocument();
  });

  // Scenario 03: VIEW_ONLY document displays the exact view-only notice
  it('03. displays the exact VIEW_ONLY disclosure and screenshot boundary notice without rendering a PDF viewer', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockViewOnlyDetail,
    });

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for CBC Lab Report/i })
    );

    const dialog = await screen.findByRole('dialog');
    expect(
      within(dialog).getByText(
        'View Only access lets you review the information currently available for this shared document. Downloading the original file is not permitted.'
      )
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        /Software controls block file downloads, but cannot prevent hardware photography or operating system screenshots/i
      )
    ).toBeInTheDocument();
    expect(dialog.querySelector('iframe')).toBeNull();
    expect(dialog.querySelector('embed')).toBeNull();
  });

  // Scenario 04: VIEW_ONLY document hides the download button
  it('04. hides the Download Original button for VIEW_ONLY documents', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockViewOnlyDetail,
    });

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for CBC Lab Report/i })
    );

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).queryByTestId('download-original-btn')).not.toBeInTheDocument();
  });

  // Scenario 05: VIEW_AND_DOWNLOAD document displays the Download Original button
  it('05. displays the Download Original button for VIEW_AND_DOWNLOAD documents', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockDownloadDetail,
    });

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for Chest X-Ray \(PA View\)/i })
    );

    const dialog = await screen.findByRole('dialog');
    const downloadBtn = await within(dialog).findByTestId('download-original-btn');
    expect(downloadBtn).toBeInTheDocument();
    expect(downloadBtn).toHaveTextContent('Download Original');
  });

  // Scenario 06: Clicking Download Original calls the authorized download endpoint
  it('06. calls familySharingApi.downloadSharedDocument when clicking Download Original', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockDownloadDetail,
    });
    const downloadSpy = vi
      .spyOn(familySharingApi, 'downloadSharedDocument')
      .mockResolvedValueOnce({ fileName: 'Chest_XRay_PA_Nov2026.pdf' });

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for Chest X-Ray \(PA View\)/i })
    );

    const downloadBtn = await screen.findByTestId('download-original-btn');
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(downloadSpy).toHaveBeenCalledWith('doc-shared-002', 'Chest_XRay_PA_Nov2026.pdf');
    });
  });

  // Scenario 07: Duplicate download clicks are prevented while a download is in progress
  it('07. disables the Download Original button and prevents duplicate requests while preparing download', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockDownloadDetail,
    });

    let resolveDownload!: (value: { fileName: string }) => void;
    const downloadPromise = new Promise<{ fileName: string }>((res) => {
      resolveDownload = res;
    });
    const downloadSpy = vi
      .spyOn(familySharingApi, 'downloadSharedDocument')
      .mockReturnValueOnce(downloadPromise);

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for Chest X-Ray \(PA View\)/i })
    );

    const downloadBtn = await screen.findByTestId('download-original-btn');
    fireEvent.click(downloadBtn);
    fireEvent.click(downloadBtn);
    fireEvent.click(downloadBtn);

    expect(downloadBtn).toBeDisabled();
    expect(downloadBtn).toHaveTextContent('Preparing download...');
    expect(downloadSpy).toHaveBeenCalledTimes(1);

    resolveDownload({ fileName: 'Chest_XRay_PA_Nov2026.pdf' });
    await waitFor(() => {
      expect(screen.getByTestId('download-initiated-banner')).toBeInTheDocument();
    });
  });

  // Scenario 08: Successful download response triggers browser download initiation and honest status message
  it('08. displays honest "Download initiated" status banner after download starts', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockDownloadDetail,
    });
    vi.spyOn(familySharingApi, 'downloadSharedDocument').mockResolvedValueOnce({
      fileName: 'Chest_XRay_PA_Nov2026.pdf',
    });

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for Chest X-Ray \(PA View\)/i })
    );

    const downloadBtn = await screen.findByTestId('download-original-btn');
    fireEvent.click(downloadBtn);

    const initiatedBanner = await screen.findByTestId('download-initiated-banner');
    expect(initiatedBanner).toHaveTextContent(
      'Download initiated — check your browser downloads.'
    );
    expect(initiatedBanner.textContent).not.toMatch(/Download completed/i);
  });

  // Scenario 09: Temporary object URL is revoked/cleaned up after download initiation
  it('09. creates temporary blob URL and immediately calls URL.revokeObjectURL in downloadSharedDocument', async () => {
    const createObjUrlSpy = vi.fn().mockReturnValue('blob:http://localhost:3000/temp-uuid');
    const revokeObjUrlSpy = vi.fn();
    window.URL.createObjectURL = createObjUrlSpy;
    window.URL.revokeObjectURL = revokeObjUrlSpy;

    const mockFetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (h: string) =>
          h.toLowerCase() === 'content-disposition'
            ? 'attachment; filename="Chest_XRay_PA_Nov2026.pdf"'
            : null,
      },
      blob: async () => new Blob(['%PDF-1.4 encrypted-decrypted'], { type: 'application/pdf' }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const result = await familySharingApi.downloadSharedDocument(
      'doc-shared-002',
      'fallback.pdf'
    );

    expect(result.fileName).toBe('Chest_XRay_PA_Nov2026.pdf');
    expect(createObjUrlSpy).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(revokeObjUrlSpy).toHaveBeenCalledWith('blob:http://localhost:3000/temp-uuid');
    });
  });

  // Scenario 10: 403 permission denied shows a clear permission-denied state and downgrades to VIEW_ONLY
  it('10. shows permission denied banner and downgrades modal to VIEW_ONLY on 403 SHARING_PERMISSION_DENIED', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockDownloadDetail,
    });

    const permErr = new Error('Download not permitted') as Error & {
      code?: string;
      status?: number;
    };
    permErr.code = 'SHARING_PERMISSION_DENIED';
    permErr.status = 403;
    vi.spyOn(familySharingApi, 'downloadSharedDocument').mockRejectedValueOnce(permErr);

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for Chest X-Ray \(PA View\)/i })
    );

    const downloadBtn = await screen.findByTestId('download-original-btn');
    fireEvent.click(downloadBtn);

    expect(await screen.findByTestId('download-permission-denied-banner')).toBeInTheDocument();
    expect(screen.getByText('Download Not Permitted')).toBeInTheDocument();
    // Download button should no longer be available after downgrade to VIEW_ONLY
    expect(screen.queryByTestId('download-original-btn')).not.toBeInTheDocument();
  });

  // Scenario 11: 403 expired grant shows an expired-access state and clears stale sensitive metadata
  it('11. clears stale sensitive metadata and shows Access Expired state on 403 SHARING_GRANT_EXPIRED', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    const expErr = new Error('Grant expired') as Error & { code?: string; status?: number };
    expErr.code = 'SHARING_GRANT_EXPIRED';
    expErr.status = 403;
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockRejectedValueOnce(expErr);

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for CBC Lab Report/i })
    );

    expect(await screen.findByTestId('detail-auth-loss-expired')).toBeInTheDocument();
    expect(screen.getByText('Access Expired')).toBeInTheDocument();
    expect(screen.queryByTestId('detail-original-filename')).not.toBeInTheDocument();
  });

  // Scenario 12: 403 revoked grant shows a revoked-access state and clears stale sensitive metadata
  it('12. clears stale sensitive metadata and shows Access Revoked state on 403 SHARING_GRANT_REVOKED', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    const revErr = new Error('Grant revoked') as Error & { code?: string; status?: number };
    revErr.code = 'SHARING_GRANT_REVOKED';
    revErr.status = 403;
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockRejectedValueOnce(revErr);

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for CBC Lab Report/i })
    );

    expect(await screen.findByTestId('detail-auth-loss-revoked')).toBeInTheDocument();
    expect(screen.getByText('Access Revoked by Patient')).toBeInTheDocument();
    expect(screen.queryByTestId('detail-original-filename')).not.toBeInTheDocument();
  });

  // Scenario 13: 404 missing/deleted document shows an unavailable-document state
  it('13. clears stale sensitive metadata and shows Document No Longer Available on 404 SHARING_DOCUMENT_UNAVAILABLE', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    const unavailErr = new Error('Document deleted') as Error & {
      code?: string;
      status?: number;
    };
    unavailErr.code = 'SHARING_DOCUMENT_UNAVAILABLE';
    unavailErr.status = 404;
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockRejectedValueOnce(unavailErr);

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for CBC Lab Report/i })
    );

    expect(await screen.findByTestId('detail-auth-loss-unavailable')).toBeInTheDocument();
    expect(screen.getByText('Document No Longer Available')).toBeInTheDocument();
    expect(screen.queryByTestId('detail-original-filename')).not.toBeInTheDocument();
  });

  // Scenario 14: 401 session expiration shows a re-authentication state
  it('14. clears stale sensitive metadata and shows Session Expired state with Sign In CTA on 401', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    const authErr = new Error('Authentication required') as Error & {
      code?: string;
      status?: number;
    };
    authErr.status = 401;
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockRejectedValueOnce(authErr);

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for CBC Lab Report/i })
    );

    expect(await screen.findByTestId('detail-auth-loss-session_expired')).toBeInTheDocument();
    expect(screen.getByText('Session Expired — Sign In Required')).toBeInTheDocument();

    const signInBtn = screen.getByRole('button', { name: /Sign In Again/i });
    fireEvent.click(signInBtn);
    expect(await screen.findByTestId('login-page')).toBeInTheDocument();
  });

  // Scenario 15: Network/server error shows a safe retry/error state
  it('15. displays a safe error banner when download fails with a network or 500 server error', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockDownloadDetail,
    });
    const srvErr = new Error('Unable to decrypt or stream document right now.') as Error & {
      status?: number;
    };
    srvErr.status = 500;
    vi.spyOn(familySharingApi, 'downloadSharedDocument').mockRejectedValueOnce(srvErr);

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for Chest X-Ray \(PA View\)/i })
    );

    const downloadBtn = await screen.findByTestId('download-original-btn');
    fireEvent.click(downloadBtn);

    const errBanner = await screen.findByTestId('download-error-banner');
    expect(errBanner).toHaveTextContent('Unable to decrypt or stream document right now.');
    // Button should re-enable so user can retry
    expect(downloadBtn).not.toBeDisabled();
  });

  // Scenario 16: Closing the detail view with the Close button works
  it('16. closes the Document Details modal when clicking the Close button', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockViewOnlyDetail,
    });

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for CBC Lab Report/i })
    );

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('detail-modal-close-btn'));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  // Scenario 17: Closing the detail view with Escape works
  it('17. closes the Document Details modal when pressing the Escape key', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockViewOnlyDetail,
    });

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for CBC Lab Report/i })
    );

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  // Scenario 18: Focus moves into the detail view on open and returns to triggering View Details button on close
  it('18. moves focus into the modal on open and restores focus to the triggering View Details button on close', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockViewOnlyDetail,
    });

    renderWorkspace();

    const triggerBtn = await screen.findByRole('button', {
      name: /View details for CBC Lab Report/i,
    });
    triggerBtn.focus();
    expect(document.activeElement).toBe(triggerBtn);

    fireEvent.click(triggerBtn);

    const closeIconBtn = await screen.findByTestId('detail-modal-close-icon-btn');
    await waitFor(() => {
      expect(document.activeElement).toBe(closeIconBtn);
    });

    fireEvent.click(closeIconBtn);

    await waitFor(() => {
      expect(document.activeElement).toBe(triggerBtn);
    });
  });

  // Scenario 19: Long document titles and filenames wrap without overflow
  it('19. applies break-words and break-all to long document titles and original filenames', async () => {
    const longDocMeta: SharedDocumentDetailMetadata = {
      ...mockDownloadDetail,
      title:
        'Comprehensive Multi-Departmental Cardiopulmonary & High-Resolution Diagnostic Thoracic Evaluation Report (2026 Annual Follow-Up)',
      originalFileName:
        'Comprehensive_Multi_Departmental_Cardiopulmonary_Diagnostic_Thoracic_Evaluation_Report_2026_Annual_Follow_Up_Verified.pdf',
    };

    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: longDocMeta,
    });

    renderWorkspace();

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for Chest X-Ray \(PA View\)/i })
    );

    const dialog = await screen.findByRole('dialog');
    const heading = await within(dialog).findByRole('heading', {
      name: /Comprehensive Multi-Departmental Cardiopulmonary/i,
    });
    expect(heading.className).toContain('break-words');

    const fileNameEl = within(dialog).getByTestId('detail-original-filename');
    expect(fileNameEl.className).toContain('break-all');
  });

  // Scenario 20: Nepali localization renders translated detail and download labels
  it('20. renders Nepali translated labels for Document Details, View Only notice, and Download Original button', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: mockDownloadDetail,
    });

    renderWorkspace();

    await screen.findByText('Shared With Me');

    // Switch to Nepali
    fireEvent.click(screen.getByRole('button', { name: /Select language/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /नेपाली \(Nepali\)/i }));

    fireEvent.click(
      await screen.findByRole('button', { name: /View details for Chest X-Ray \(PA View\)/i })
    );

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('साझा कागजात विवरण')).toBeInTheDocument();
    expect(within(dialog).getByText('कागजात जानकारी')).toBeInTheDocument();
    expect(within(dialog).getByText('साझेदारी र स्रोत')).toBeInTheDocument();
    expect(within(dialog).getByTestId('download-original-btn')).toHaveTextContent(
      'मूल फाइल डाउनलोड गर्नुहोस्'
    );
  });
});

