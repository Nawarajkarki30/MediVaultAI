// @vitest-environment jsdom
// frontend/src/test/SharedWithMeWorkspace.test.tsx
// MediVault AI — Screen 06 Checkpoint 3: Recipient Shared Documents Workspace Test Suite
// Verifies 20 comprehensive scenarios covering authorized rendering, summary metrics, stacked cards,
// multi-grant permission transition, facet filtering, debounced search, sorting, empty/error states,
// email verification gate, Checkpoint 4 modal, and bilingual localization.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { SharedWithMePage } from '../pages/family/SharedWithMePage';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { SafeUser } from '../types/auth';
import { familySharingApi } from '../services/familySharing.api';
import { SharedDocumentsResponse } from '../types/sharedWithMe';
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

describe('Screen 06 Checkpoint 3 — Recipient Shared Documents Workspace', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithAuth = (
    authValue = createMockAuthContext(),
    props: { isDemo?: boolean } = {}
  ) => {
    return render(
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={['/family/shared-with-me']}>
          <Routes>
            <Route
              path="/family/shared-with-me"
              element={<SharedWithMePage {...props} />}
            />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );
  };

  // Scenario 1: Authorized Rendering
  it('01. renders Screen 06 workspace with hero header, title, and "Shared With Me" pill', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );

    renderWithAuth();

    expect(await screen.findByText('Shared With Me')).toBeInTheDocument();
    expect(screen.getByText('Health Documents Shared With You')).toBeInTheDocument();
    expect(
      screen.getByText('Documents your family members have shared with you for a limited time.')
    ).toBeInTheDocument();
    expect(screen.getByText('MediVault')).toBeInTheDocument();
  });

  // Scenario 2: Summary Metrics Display
  it('02. correctly renders 4 summary metrics from backend response', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );

    renderWithAuth();

    expect(await screen.findByTestId('metric-shared-documents')).toBeInTheDocument();
    expect(screen.getByTestId('metric-sharing-members')).toBeInTheDocument();
    expect(screen.getByTestId('metric-access-types')).toBeInTheDocument();
    expect(screen.getByTestId('metric-earliest-expiry')).toBeInTheDocument();

    // Verify values
    expect(screen.getByText('8')).toBeInTheDocument(); // total documents
    expect(screen.getByText('24 days')).toBeInTheDocument(); // earliest expiry
  });

  // Scenario 3: Stacked Document Cards Rendering
  it('03. correctly renders document cards with red PDF icon, title, and metadata line', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );

    renderWithAuth();

    expect(await screen.findByText('CBC Lab Report')).toBeInTheDocument();
    expect(screen.getByText('Chest X-Ray (PA View)')).toBeInTheDocument();
    expect(screen.getByText('Diabetes Prescription')).toBeInTheDocument();
    expect(screen.getAllByText('Discharge Summary').length).toBeGreaterThanOrEqual(1);

    // Red PDF badges
    const pdfLabels = screen.getAllByText('PDF');
    expect(pdfLabels.length).toBeGreaterThanOrEqual(4);
  });

  // Scenario 4: Active Status Badge
  it('04. displays green "Active" badge for active document grants', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );

    renderWithAuth();

    await screen.findByText('CBC Lab Report');
    const activeBadges = screen.getAllByText('Active');
    expect(activeBadges.length).toBeGreaterThanOrEqual(1);
  });

  // Scenario 5: View Only vs View & Download Badges
  it('05. displays View Only vs View & Download badges based on effectivePermission', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );

    renderWithAuth();

    await screen.findByText('CBC Lab Report');
    const viewOnlyBadges = screen.getAllByText('View Only');
    const downloadBadges = screen.getAllByText('View & Download');

    expect(viewOnlyBadges.length).toBeGreaterThan(0);
    expect(downloadBadges.length).toBeGreaterThan(0);
  });

  // Scenario 6: Multi-Grant Expiration Transition Notification
  it('06. displays nextPermissionTransition chip when download expires earlier than view access', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );

    renderWithAuth();

    // doc-shared-004 has download transition in 7 days
    expect(
      await screen.findByText(/Download expires in 7d; View-only continues/i)
    ).toBeInTheDocument();
  });

  // Scenario 7: Document Deduplication Display
  it('07. renders exactly 1 consolidated card per documentId without duplicates', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );

    renderWithAuth();

    await screen.findByText('CBC Lab Report');
    const dischargeCards = screen.getAllByTestId('shared-document-card-doc-shared-004');
    expect(dischargeCards.length).toBe(1);
  });

  // Scenario 8: Desktop Filter Sidebar Facets
  it('08. renders sharing members, permissions, and categories in desktop filter sidebar', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );

    renderWithAuth();

    expect(await screen.findByText('Filters')).toBeInTheDocument();
    expect(screen.getByText('Suman Poudel')).toBeInTheDocument();
    expect(screen.getByText('Asha Poudel')).toBeInTheDocument();
    expect(screen.getByText('Sharing Member')).toBeInTheDocument();
    expect(screen.getByText('Access Permission')).toBeInTheDocument();
  });

  // Scenario 9: Desktop Filter by Sharing Member
  it('09. triggers API call with sharingMemberId when a member facet is clicked', async () => {
    const apiSpy = vi
      .spyOn(familySharingApi, 'getSharedDocuments')
      .mockResolvedValue(DEMO_SHARED_DOCUMENTS_RESPONSE);

    renderWithAuth();

    const sumanBtn = await screen.findByRole('button', { name: /Suman Poudel/i });
    fireEvent.click(sumanBtn);

    await waitFor(() => {
      expect(apiSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          sharingMemberId: 'patient-suman-01',
        })
      );
    });
  });

  // Scenario 10: Desktop Filter by Permission
  it('10. triggers API call with permission when View Only facet is clicked', async () => {
    const apiSpy = vi
      .spyOn(familySharingApi, 'getSharedDocuments')
      .mockResolvedValue(DEMO_SHARED_DOCUMENTS_RESPONSE);

    renderWithAuth();

    // Click permission filter button
    const permBtn = await screen.findByRole('button', { name: /View Only \(5\)/i });
    fireEvent.click(permBtn);

    await waitFor(() => {
      expect(apiSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          permission: 'VIEW_ONLY',
        })
      );
    });
  });

  // Scenario 11: Desktop Filter by Category
  it('11. triggers API call with category when a category facet is clicked', async () => {
    const apiSpy = vi
      .spyOn(familySharingApi, 'getSharedDocuments')
      .mockResolvedValue(DEMO_SHARED_DOCUMENTS_RESPONSE);

    renderWithAuth();

    const imagingBtn = await screen.findByRole('button', { name: /Imaging \(2\)/i });
    fireEvent.click(imagingBtn);

    await waitFor(() => {
      expect(apiSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'IMAGING_REPORT',
        })
      );
    });
  });

  // Scenario 12: Clear Filters Action
  it('12. resets all filters to default when Clear Filters is clicked', async () => {
    const apiSpy = vi
      .spyOn(familySharingApi, 'getSharedDocuments')
      .mockResolvedValue(DEMO_SHARED_DOCUMENTS_RESPONSE);

    renderWithAuth();

    // Apply a member filter first
    const sumanBtn = await screen.findByRole('button', { name: /Suman Poudel/i });
    fireEvent.click(sumanBtn);

    // Click clear filters
    const clearBtns = await screen.findAllByRole('button', { name: /Clear Filters/i });
    fireEvent.click(clearBtns[0]);

    await waitFor(() => {
      expect(apiSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({
          sharingMemberId: undefined,
          status: 'ACTIVE',
          category: 'ALL',
        })
      );
    });
  });

  // Scenario 13: Search Input Debounce
  it('13. debounces search input and dispatches search query to API', async () => {
    const apiSpy = vi
      .spyOn(familySharingApi, 'getSharedDocuments')
      .mockResolvedValue(DEMO_SHARED_DOCUMENTS_RESPONSE);

    renderWithAuth();

    const searchInput = await screen.findByPlaceholderText('Search shared documents...');
    fireEvent.change(searchInput, { target: { value: 'Diabetes' } });

    await waitFor(
      () => {
        expect(apiSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            search: 'Diabetes',
          })
        );
      },
      { timeout: 1000 }
    );
  });

  // Scenario 14: Sort Selection
  it('14. updates sortBy parameter when dropdown selection changes', async () => {
    const apiSpy = vi
      .spyOn(familySharingApi, 'getSharedDocuments')
      .mockResolvedValue(DEMO_SHARED_DOCUMENTS_RESPONSE);

    renderWithAuth();

    const sortSelect = await screen.findByLabelText('Sort documents');
    fireEvent.change(sortSelect, { target: { value: 'title' } });

    await waitFor(() => {
      expect(apiSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          sortBy: 'title',
          sortOrder: 'asc',
        })
      );
    });
  });

  // Scenario 15: Filter Mismatch Empty State
  it('15. renders filter mismatch empty state with clear filters button when 0 items match', async () => {
    const emptyResponse: SharedDocumentsResponse = {
      ...DEMO_SHARED_DOCUMENTS_RESPONSE,
      documents: [],
      pagination: {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 1,
      },
    };

    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValue(emptyResponse);

    renderWithAuth();

    // Trigger a filter so activeFiltersCount > 0
    const sumanBtn = await screen.findByRole('button', { name: /Suman Poudel/i });
    fireEvent.click(sumanBtn);

    expect(await screen.findByTestId('shared-with-me-filter-mismatch')).toBeInTheDocument();
    expect(screen.getByText('No Matching Shared Documents')).toBeInTheDocument();
    expect(
      screen.getByText('Try clearing some filters or searching with a different term.')
    ).toBeInTheDocument();
  });

  // Scenario 16: True Empty State
  it('16. renders true empty state when 0 documents are shared and no filters are active', async () => {
    const trueEmptyResponse: SharedDocumentsResponse = {
      success: true,
      summary: {
        totalAccessibleDocuments: 0,
        totalSharingMembers: 0,
        accessTypesCount: { viewOnly: 0, viewAndDownload: 0 },
        earliestExpiresAt: null,
        earliestExpiryDays: null,
      },
      sharingMembers: [],
      categories: [],
      documents: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    };

    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(trueEmptyResponse);

    renderWithAuth();

    expect(await screen.findByTestId('shared-with-me-true-empty')).toBeInTheDocument();
    expect(
      screen.getByText('No Health Documents Shared With You Yet')
    ).toBeInTheDocument();
  });

  // Scenario 17: Email Unverified Gate
  it('17. renders EmailUnverifiedState when backend returns AUTH_EMAIL_UNVERIFIED (403)', async () => {
    const unverifiedErr = new Error('Email verification required') as Error & {
      code: string;
      status: number;
    };
    unverifiedErr.code = 'AUTH_EMAIL_UNVERIFIED';
    unverifiedErr.status = 403;

    vi.spyOn(familySharingApi, 'getSharedDocuments').mockRejectedValueOnce(unverifiedErr);

    renderWithAuth();

    expect(await screen.findByTestId('email-unverified-state')).toBeInTheDocument();
    expect(screen.getByText('Email Verification Mandatory')).toBeInTheDocument();
  });

  // Scenario 18: Network Error Banner & Retry
  it('18. displays error banner with Retry button and recovers when clicked', async () => {
    const apiSpy = vi
      .spyOn(familySharingApi, 'getSharedDocuments')
      .mockRejectedValueOnce(new Error('Network connection timeout'))
      .mockResolvedValueOnce(DEMO_SHARED_DOCUMENTS_RESPONSE);

    renderWithAuth();

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Unable to Load Shared Documents')).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /Retry/i });
    fireEvent.click(retryBtn);

    expect(await screen.findByText('CBC Lab Report')).toBeInTheDocument();
    expect(apiSpy).toHaveBeenCalledTimes(2);
  });

  // Scenario 19: Document Details Modal (Checkpoint 4)
  it('19. opens Document Details modal when clicking "View Details >"', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );
    vi.spyOn(familySharingApi, 'getSharedDocumentMetadata').mockResolvedValueOnce({
      success: true,
      document: {
        id: 'doc-shared-001',
        title: 'CBC Lab Report',
        originalFileName: 'CBC_CompleteBloodCount_Oct2026.pdf',
        mimeType: 'application/pdf',
        category: 'LABORATORY_REPORT',
        fileSize: 1258291,
        documentDate: '2026-10-15',
        createdAt: new Date().toISOString(),
        permissionLevel: 'VIEW_ONLY',
        grantExpiresAt: new Date(Date.now() + 24 * 86400000).toISOString(),
        patientName: 'Suman Poudel',
        grantId: 'grant-cbc-01',
        relationship: 'Father',
        effectivePermission: 'VIEW_ONLY',
        canDownload: false,
      },
    });

    renderWithAuth();

    const detailsBtn = await screen.findByRole('button', {
      name: /View details for CBC Lab Report/i,
    });
    fireEvent.click(detailsBtn);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Shared Document Details')).toBeInTheDocument();
    expect(
      screen.getByText(
        /View Only access lets you review the information currently available for this shared document/i
      )
    ).toBeInTheDocument();

    // Close button dismisses modal
    const closeBtn = screen.getByTestId('detail-modal-close-btn');
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  // Scenario 20: Bilingual Localization (Nepali)
  it('20. switches language to Nepali and updates headings, metrics, and labels', async () => {
    vi.spyOn(familySharingApi, 'getSharedDocuments').mockResolvedValueOnce(
      DEMO_SHARED_DOCUMENTS_RESPONSE
    );

    renderWithAuth();

    await screen.findByText('Shared With Me');

    // Open language menu and select Nepali
    const langBtn = screen.getByRole('button', { name: /Select language/i });
    fireEvent.click(langBtn);

    const nepaliBtn = screen.getByRole('menuitem', { name: /नेपाली \(Nepali\)/i });
    fireEvent.click(nepaliBtn);

    expect(await screen.findByText('मलाई साझा गरिएको')).toBeInTheDocument();
    expect(screen.getByText('तपाईंसँग साझा गरिएका स्वास्थ्य कागजातहरू')).toBeInTheDocument();
    expect(screen.getAllByText('साझा कागजातहरू').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('साझा गर्ने सदस्यहरू')).toBeInTheDocument();
  });
});
