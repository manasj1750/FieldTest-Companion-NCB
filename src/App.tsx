import React, { useEffect, useState } from "react";
import type { NavTab } from "./components/common/Navigation";
import { Header } from "./components/common/Header";
import { Navigation } from "./components/common/Navigation";
import { DashboardView } from "./components/dashboard/DashboardView";
import { NewTestWizard } from "./components/new-test/NewTestWizard";
import { TestLogView } from "./components/test-log/TestLogView";
import { VerificationView } from "./components/verification/VerificationView";
import { PrintableReportView } from "./components/report/PrintableReportView";
import { SettingsView } from "./components/settings/SettingsView";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { AuthModal } from "./components/auth/AuthModal";
import {
  getStoredRecords,
  saveRecord,
  getStoredOperatorProfile,
  saveStoredOperatorProfile,
  resetToDemoRecords,
} from "./services/storage/recordStore";
import { getActiveUser, setActiveUser } from "./services/api/authService";
import type { OperatorProfile, TestRecord } from "./types/testRecord";
import type { UserAccount } from "./types/auth";

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [records, setRecords] = useState<TestRecord[]>([]);
  const [currentUser, setCurrentUser] = useState<UserAccount>(getActiveUser());
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [inspectRecordId, setInspectRecordId] = useState<string | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // Show temporary toast notification
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Convert UserAccount to OperatorProfile format
  const currentOperatorProfile: OperatorProfile = {
    operatorId: currentUser.badgeNumber,
    name: currentUser.name,
    badgeNumber: currentUser.badgeNumber,
    unit: currentUser.unit,
    station: currentUser.station,
  };

  // Load records on initial render and subscribe to changes
  useEffect(() => {
    const loaded = getStoredRecords();
    setRecords(loaded);

    const handleStorageUpdate = () => {
      setRecords(getStoredRecords());
    };

    const handleAuthChange = () => {
      const updatedUser = getActiveUser();
      setCurrentUser(updatedUser);
      showToast(`Logged in as ${updatedUser.name} (${updatedUser.email})`);
    };

    window.addEventListener("fieldtest_records_updated", handleStorageUpdate);
    window.addEventListener("fieldtest_auth_changed", handleAuthChange);

    return () => {
      window.removeEventListener("fieldtest_records_updated", handleStorageUpdate);
      window.removeEventListener("fieldtest_auth_changed", handleAuthChange);
    };
  }, []);

  // Save new record
  const handleRecordSaved = (newRecord: TestRecord) => {
    saveRecord(newRecord);
    showToast(`Record ${newRecord.id} cryptographically signed & uploaded to Central DB!`);
    setActiveTab("test-log");
  };

  // Navigate to verification page with a specific record
  const handleVerifyRecord = (rec: TestRecord) => {
    setInspectRecordId(rec.id);
    setActiveTab("verification");
  };

  // Navigate to printable report with a specific record
  const handlePrintReport = (rec: TestRecord) => {
    setInspectRecordId(rec.id);
    setActiveTab("reports");
  };

  // Reset to original demo dataset
  const handleResetDemoData = () => {
    const fresh = resetToDemoRecords();
    setRecords(fresh);
    showToast("Demo dataset restored to 10 calibrated records.");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-14 left-1/2 transform -translate-x-1/2 z-50 bg-blue-600 text-white px-4 py-2 rounded-full text-xs sm:text-sm font-semibold shadow-2xl border border-blue-400 animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <Header
        currentUser={currentUser}
        isDemoMode={isDemoMode}
        onToggleDemoMode={() => {
          setIsDemoMode((prev) => !prev);
          showToast(`Switched to ${!isDemoMode ? "Demo Presets" : "Live Camera Mode"}`);
        }}
        onOpenSettings={() => setActiveTab("settings")}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenAdminPortal={() => setActiveTab("admin")}
      />

      {/* Navigation (Desktop bar + Mobile bottom nav) */}
      <Navigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isAdmin={currentUser.role === "admin"}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "dashboard" && (
          <DashboardView
            records={records}
            onStartNewTest={() => setActiveTab("new-test")}
            onSelectRecord={(rec) => handleVerifyRecord(rec)}
            onVerifyRecord={handleVerifyRecord}
            onViewAllLogs={() => setActiveTab("test-log")}
          />
        )}

        {activeTab === "new-test" && (
          <NewTestWizard
            operator={currentOperatorProfile}
            currentUserEmail={currentUser.email}
            onRecordSaved={handleRecordSaved}
            onCancel={() => setActiveTab("dashboard")}
          />
        )}

        {activeTab === "test-log" && (
          <TestLogView
            records={records}
            onStartNewTest={() => setActiveTab("new-test")}
            onVerifyRecord={handleVerifyRecord}
            onPrintReport={handlePrintReport}
            onResetDemoData={handleResetDemoData}
          />
        )}

        {activeTab === "verification" && (
          <VerificationView
            records={records}
            initialRecordId={inspectRecordId}
          />
        )}

        {activeTab === "reports" && (
          <PrintableReportView
            records={records}
            initialRecordId={inspectRecordId}
            onBack={() => setActiveTab("test-log")}
          />
        )}

        {activeTab === "admin" && (
          <AdminDashboard
            currentUser={currentUser}
            onVerifyRecord={handleVerifyRecord}
            onPrintReport={handlePrintReport}
          />
        )}

        {activeTab === "settings" && (
          <SettingsView
            operator={currentOperatorProfile}
            onUpdateOperator={(op) => {
              saveStoredOperatorProfile(op);
              showToast("Officer profile updated.");
            }}
            recordCount={records.length}
            isDemoMode={isDemoMode}
            onToggleDemoMode={() => setIsDemoMode((prev) => !prev)}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(user) => {
          showToast(`Welcome, ${user.name} (${user.badgeNumber})`);
        }}
      />
    </div>
  );
};

export default App;
