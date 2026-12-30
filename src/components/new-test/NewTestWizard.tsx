import React, { useState } from "react";
import {
  FileText,
  Camera,
  Sliders,
  CheckCircle2,
  ShieldCheck,
  X,
} from "lucide-react";
import type {
  CalibrationMetrics,
  ClassificationOutput,
  OperatorProfile,
  TestRecord,
} from "../../types/testRecord";
import { Step1TestInfo, type Step1FormData } from "./Step1TestInfo";
import { Step2CameraCapture } from "./Step2CameraCapture";
import { Step3Calibration } from "./Step3Calibration";
import { Step4Result } from "./Step4Result";
import { Step5DigitalSeal } from "./Step5DigitalSeal";
import { classifyTestReaction } from "../../services/classification/engine";

interface NewTestWizardProps {
  operator: OperatorProfile;
  currentUserEmail?: string;
  onRecordSaved: (record: TestRecord) => void;
  onCancel: () => void;
}

export const NewTestWizard: React.FC<NewTestWizardProps> = ({
  operator,
  currentUserEmail,
  onRecordSaved,
  onCancel,
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Workflow state
  const [testInfo, setTestInfo] = useState<Step1FormData | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [calibration, setCalibration] = useState<CalibrationMetrics | null>(null);
  const [classification, setClassification] = useState<ClassificationOutput | null>(null);

  const steps = [
    { num: 1, title: "Test Info", icon: FileText },
    { num: 2, title: "Camera Capture", icon: Camera },
    { num: 3, title: "Calibration", icon: Sliders },
    { num: 4, title: "Result", icon: CheckCircle2 },
    { num: 5, title: "Digital Seal", icon: ShieldCheck },
  ];

  // Step 1 Handler
  const handleStep1Complete = (data: Step1FormData) => {
    setTestInfo(data);
    setCurrentStep(2);
  };

  // Step 2 Handler
  const handleStep2Complete = (imageDataUrl: string) => {
    setCapturedImage(imageDataUrl);
    setCurrentStep(3);
  };

  // Step 3 Handler
  const handleStep3Complete = (calib: CalibrationMetrics) => {
    setCalibration(calib);
    if (testInfo) {
      const classified = classifyTestReaction(calib, testInfo.kitProfile);
      setClassification(classified);
      setCurrentStep(4);
    }
  };

  // Step 4 Handler
  const handleStep4Complete = () => {
    setCurrentStep(5);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Wizard Header and Stepper Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Field Test Digital Acquisition Workflow
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Follow standardized protocol to generate tamper-evident presumptive evidence.
            </p>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            title="Exit Workflow"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Indicators */}
        <div className="grid grid-cols-5 gap-2 pt-4">
          {steps.map((s) => {
            const isDone = currentStep > s.num;
            const isCurrent = currentStep === s.num;
            return (
              <div
                key={s.num}
                className={`flex flex-col items-center text-center transition-colors ${
                  isCurrent
                    ? "text-blue-400 font-bold"
                    : isDone
                    ? "text-emerald-400"
                    : "text-slate-500"
                }`}
              >
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-semibold mb-1 transition-all ${
                    isCurrent
                      ? "bg-blue-600 text-white ring-4 ring-blue-900/50 shadow-md"
                      : isDone
                      ? "bg-emerald-950 text-emerald-300 border border-emerald-600"
                      : "bg-slate-800 text-slate-400 border border-slate-700"
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                </div>
                <span className="text-[10px] sm:text-xs hidden sm:inline truncate max-w-full">
                  {s.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content Panels */}
      {currentStep === 1 && (
        <Step1TestInfo
          initialData={testInfo || undefined}
          operator={operator}
          onNext={handleStep1Complete}
          onCancel={onCancel}
        />
      )}

      {currentStep === 2 && (
        <Step2CameraCapture
          onCaptureComplete={handleStep2Complete}
          onBack={() => setCurrentStep(1)}
        />
      )}

      {currentStep === 3 && capturedImage && (
        <Step3Calibration
          imageDataUrl={capturedImage}
          onCalibrationComplete={handleStep3Complete}
          onBack={() => setCurrentStep(2)}
        />
      )}

      {currentStep === 4 && testInfo && calibration && classification && (
        <Step4Result
          testInfo={testInfo}
          calibration={calibration}
          classification={classification}
          onContinue={handleStep4Complete}
          onBack={() => setCurrentStep(3)}
        />
      )}

      {currentStep === 5 &&
        testInfo &&
        capturedImage &&
        calibration &&
        classification && (
          <Step5DigitalSeal
            testInfo={testInfo}
            imageDataUrl={capturedImage}
            calibration={calibration}
            classification={classification}
            currentUserEmail={currentUserEmail}
            onSaveRecord={onRecordSaved}
            onBack={() => setCurrentStep(4)}
          />
        )}
    </div>
  );
};
