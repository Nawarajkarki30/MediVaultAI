"""
MediVault AI — Phase 2D.3A: Document Intelligence Worker Protocol & Data Schemas
Protocol Version: v1
Enforces strict medical-safety defaults: verificationStatus is ALWAYS 'unverified'.
"""

from typing import List, Optional, Dict, Any, Literal
from pydantic import BaseModel, Field, ConfigDict

ConfidenceLevel = Literal["high", "medium", "low"]
VerificationStatus = Literal["unverified", "flagged", "reviewed"]
WorkerStatus = Literal["SUCCESS", "FAILED", "UNSUPPORTED_FORMAT"]

class WorkerOptions(BaseModel):
    model_config = ConfigDict(extra="ignore")
    maxPages: int = 10
    ocrDpi: int = 150
    timeoutMs: int = 55000

class WorkerInputPayload(BaseModel):
    model_config = ConfigDict(extra="ignore")
    protocolVersion: str = "v1"
    documentId: str
    mimeType: str
    fileBase64: str
    options: WorkerOptions = Field(default_factory=WorkerOptions)

class SourceReferenceLocation(BaseModel):
    page: int
    table: Optional[str] = None
    row: Optional[int] = None
    snippet: Optional[str] = None

class PatientCorrection(BaseModel):
    originalValue: str
    correctedValue: str
    reason: Optional[str] = None
    timestamp: str

class ExtractedFieldItem(BaseModel):
    id: str
    fieldName: str
    labelEn: str
    labelNe: str
    value: str
    unit: Optional[str] = None
    referenceRange: Optional[str] = None
    confidence: ConfidenceLevel = "medium"
    source: SourceReferenceLocation
    verificationStatus: VerificationStatus = "unverified"
    isFlagged: bool = False
    clinicalNote: Optional[str] = None

class ExtractedPatientInfo(BaseModel):
    fullName: ExtractedFieldItem
    dateOfBirth: ExtractedFieldItem
    patientId: ExtractedFieldItem

class ExtractedReportInfo(BaseModel):
    reportDate: ExtractedFieldItem
    facility: ExtractedFieldItem
    department: ExtractedFieldItem
    documentType: ExtractedFieldItem

class ExtractedLabResult(BaseModel):
    id: str
    testName: str
    extractedValue: str
    unit: str = ""
    referenceRange: str = ""
    confidence: ConfidenceLevel = "medium"
    source: SourceReferenceLocation
    verificationStatus: VerificationStatus = "unverified"
    isFlagged: bool = False

class ExtractedMedication(BaseModel):
    id: str
    medicationName: str
    strength: str = ""
    instructions: str = ""
    frequency: str = ""
    confidence: ConfidenceLevel = "low"
    source: SourceReferenceLocation
    verificationStatus: VerificationStatus = "unverified"
    warningNotice: Optional[str] = None

class AttentionItem(BaseModel):
    id: str
    titleEn: str
    titleNe: str
    descriptionEn: str
    descriptionNe: str
    severity: Literal["high", "medium"] = "medium"
    targetSection: Literal["patient", "lab", "medication", "report"]
    targetFieldId: Optional[str] = None

class ReviewChecklistItem(BaseModel):
    id: str
    labelEn: str
    labelNe: str
    completed: bool = False

class SyntheticDocumentPage(BaseModel):
    pageNumber: int
    title: str
    contentType: Literal["lab-summary", "rx-details", "doctor-notes"]
    previewTextSnippet: str

class DocumentIntelligencePayload(BaseModel):
    documentId: str
    documentTitle: str
    documentCategory: str
    fileType: str
    fileSize: str
    uploadedAtDisplay: str
    status: Literal["needs-review", "patient-reviewed", "unable-to-read"] = "needs-review"
    totalPages: int
    reviewedFieldsCount: int = 0
    totalFieldsCount: int
    patientInfo: ExtractedPatientInfo
    reportInfo: ExtractedReportInfo
    labResults: List[ExtractedLabResult] = Field(default_factory=list)
    medications: List[ExtractedMedication] = Field(default_factory=list)
    generalNotes: str = ""
    unreadableSections: List[str] = Field(default_factory=list)
    missingFields: List[str] = Field(default_factory=list)
    attentionItems: List[AttentionItem] = Field(default_factory=list)
    checklist: List[ReviewChecklistItem] = Field(default_factory=list)
    pages: List[SyntheticDocumentPage] = Field(default_factory=list)
    isPreviewAvailable: bool = True

class ExecutionMetrics(BaseModel):
    totalPages: int
    pagesProcessed: int
    routingDecision: List[str]
    extractionDurationMs: float
    peakMemoryMb: float

class WorkerOutputPayload(BaseModel):
    protocolVersion: str = "v1"
    documentId: str
    status: WorkerStatus
    engine: str = "LOCAL_HYBRID_V1"
    errorMessage: Optional[str] = None
    executionMetrics: Optional[ExecutionMetrics] = None
    data: Optional[DocumentIntelligencePayload] = None

