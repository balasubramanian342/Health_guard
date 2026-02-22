import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Landing Page
import LandingPage from "./LandingPage";

// Individual Assessment UI
import IndividualAssessmentPage from "./individual_assessment_ui/IndividualAssessmentPage/index";
import AssessmentReportPage from "./individual_assessment_ui/AssessmentReportPage";

// Organization UI
import { MemberProvider, useMembers } from "./organization_ui/context/MemberContext";
import { NavigationHistoryProvider } from "./organization_ui/context/NavigationHistoryContext";
import { CarePlanProvider } from "./organization_ui/context/CarePlanContext";
import { PredictionWindowProvider } from "./organization_ui/context/PredictionWindowContext";
import AppRoutes from "./organization_ui/routes/AppRoutes";
import OrganizationLoginPage from "./organization_ui/pages/OrganizationLoginPage/OrganizationLoginPage";

// Mock data
import { generateMockMembers } from "./organization_ui/services/mockData";

// Styles
import "./organization_ui/App.css";

function OrganizationAppWrapper() {
  const { members, addMembers } = useMembers();

  useEffect(() => {
    if (!members || members.length === 0) {
      addMembers(generateMockMembers(100));
    }
  }, [members, addMembers]);

  return <AppRoutes />;
}

function App() {
  return (
    <div className="App">
      <Routes>
        {/* Landing Page - two portal options */}
        <Route path="/" element={<LandingPage />} />

        {/* Individual Portal */}
        <Route path="/individual" element={<IndividualAssessmentPage />} />
        <Route path="/report" element={<AssessmentReportPage />} />

        {/* Organization Portal */}
        <Route path="/org/login" element={<OrganizationLoginPage />} />
        <Route
          path="/org/*"
          element={
            <PredictionWindowProvider>
              <MemberProvider>
                <NavigationHistoryProvider>
                  <CarePlanProvider>
                    <OrganizationAppWrapper />
                  </CarePlanProvider>
                </NavigationHistoryProvider>
              </MemberProvider>
            </PredictionWindowProvider>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
