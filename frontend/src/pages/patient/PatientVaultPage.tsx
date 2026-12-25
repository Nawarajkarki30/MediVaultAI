import React from 'react';
import { useDashboardData } from '../../hooks/useDashboardData';
import { useVaultDocuments } from '../../hooks/useVaultDocuments';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { VaultHeader } from '../../components/vault/VaultHeader';
import { VaultToolbar } from '../../components/vault/VaultToolbar';
import { DocumentCard } from '../../components/vault/DocumentCard';
import { DocumentList } from '../../components/vault/DocumentList';
import { VaultPrivacyNotice } from '../../components/vault/VaultPrivacyNotice';
import { VaultEmptyState } from '../../components/vault/VaultEmptyState';
import { UploadDocumentModal } from '../../components/vault/UploadDocumentModal';
import { FilterSortPanel } from '../../components/vault/FilterSortPanel';
import { DocumentActionMenu } from '../../components/vault/DocumentActionMenu';
import { EditTitleModal } from '../../components/vault/EditTitleModal';
import { ChangeCategoryModal } from '../../components/vault/ChangeCategoryModal';
import { DeleteConfirmModal } from '../../components/vault/DeleteConfirmModal';

export const PatientVaultPage: React.FC = () => {
  const dashboard = useDashboardData();
  const vault = useVaultDocuments();

  const { language } = dashboard;

  const {
    documents,
    filteredDocuments,
    categoryCounts,
    filters,
    setSearchQuery,
    setCategory,
    setFileType,
    setStatus,
    setDateRange,
    setSortBy,
    clearFilters,
    isFiltered,
    viewMode,
    setViewMode,
    isUploadModalOpen,
    setIsUploadModalOpen,
    isFilterSheetOpen,
    setIsFilterSheetOpen,
    activeActionDocument,
    setActiveActionDocument,
    activeEditTitleDocument,
    setActiveEditTitleDocument,
    activeChangeCategoryDocument,
    setActiveChangeCategoryDocument,
    activeDeleteDocument,
    setActiveDeleteDocument,
    isLiveSession,
    isLoading,
    loadError,
    isDemoBannerDismissed,
    setIsDemoBannerDismissed,
    toastMessage,
    showToast,
    updateDocumentTitle,
    updateDocumentCategory,
    deleteDocument,
    resetDemoDocuments,
    refreshDocuments,
  } = vault;

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="space-y-4 sm:space-y-5">
        {/* 1. Health Vault Header & Demo Banner */}
        <VaultHeader
          language={language}
          onUploadClick={() => setIsUploadModalOpen(true)}
          isBannerDismissed={isLiveSession || isDemoBannerDismissed}
          onDismissBanner={() => setIsDemoBannerDismissed(true)}
        />

        {/* 2. Search, Filter Chips & View Mode Toolbar */}
        <VaultToolbar
          language={language}
          filters={filters}
          onSearchChange={setSearchQuery}
          onCategoryChange={setCategory}
          onFileTypeChange={setFileType}
          onStatusChange={setStatus}
          onSortChange={setSortBy}
          onClearFilters={clearFilters}
          isFiltered={isFiltered}
          categoryCounts={categoryCounts}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onOpenMobileFilters={() => setIsFilterSheetOpen(true)}
        />

        {/* 3. Document Library (Grid or List) */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-10 text-center text-xs text-[#64737B]">
            {language === 'en' ? 'Loading your encrypted vault…' : 'तपाईंको सुरक्षित भल्ट लोड हुँदैछ…'}
          </div>
        ) : filteredDocuments.length === 0 ? (
          <VaultEmptyState
            language={language}
            onResetFilters={clearFilters}
            onResetAllDocs={isLiveSession ? undefined : resetDemoDocuments}
            onUploadClick={() => setIsUploadModalOpen(true)}
            onRetry={() => {
              void refreshDocuments();
            }}
            isAllCleared={documents.length === 0}
            isLiveSession={isLiveSession}
            loadError={loadError}
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredDocuments.map((document) => (
              <DocumentCard
                key={document.id}
                document={document}
                language={language}
                onOpenActionMenu={(doc) => setActiveActionDocument(doc)}
              />
            ))}
          </div>
        ) : (
          <DocumentList
            documents={filteredDocuments}
            language={language}
            sortBy={filters.sortBy}
            onOpenActionMenu={(document) => setActiveActionDocument(document)}
          />
        )}

        {/* 4. Privacy Safeguards Notice */}
        <VaultPrivacyNotice language={language} />
      </div>

      {/* Vault Modals */}
      <UploadDocumentModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        language={language}
        onUploadSuccess={() => {
          refreshDocuments();
          showToast('Document encrypted and stored in vault!');
        }}
      />

      <FilterSortPanel
        isOpen={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        language={language}
        filters={filters}
        onCategoryChange={setCategory}
        onFileTypeChange={setFileType}
        onStatusChange={setStatus}
        onSortChange={setSortBy}
        onDateRangeChange={setDateRange}
        onClearFilters={clearFilters}
      />

      <DocumentActionMenu
        document={activeActionDocument}
        onClose={() => setActiveActionDocument(null)}
        language={language}
        onEditTitle={(doc) => {
          setActiveActionDocument(null);
          setActiveEditTitleDocument(doc);
        }}
        onChangeCategory={(doc) => {
          setActiveActionDocument(null);
          setActiveChangeCategoryDocument(doc);
        }}
        onDelete={(doc) => {
          setActiveActionDocument(null);
          setActiveDeleteDocument(doc);
        }}
      />

      <EditTitleModal
        document={activeEditTitleDocument}
        onClose={() => setActiveEditTitleDocument(null)}
        language={language}
        onSave={(id, newTitle) => {
          updateDocumentTitle(id, newTitle);
          showToast(`Title updated to "${newTitle}"`);
        }}
      />

      <ChangeCategoryModal
        document={activeChangeCategoryDocument}
        onClose={() => setActiveChangeCategoryDocument(null)}
        language={language}
        onSave={(id, newCat, labelEn, labelNe) => {
          updateDocumentCategory(id, newCat, labelEn, labelNe);
          showToast(`Category updated to "${language === 'en' ? labelEn : labelNe}"`);
        }}
      />

      <DeleteConfirmModal
        document={activeDeleteDocument}
        onClose={() => setActiveDeleteDocument(null)}
        language={language}
        onConfirm={(id) => {
          deleteDocument(id);
          showToast('Document removed from vault.');
        }}
      />

      {/* Floating Status Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 right-6 z-50 bg-[#1E2629] text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium border border-white/10"
        >
          {toastMessage}
        </div>
      )}
    </DashboardLayout>
  );
};

export default PatientVaultPage;
