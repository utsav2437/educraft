import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import VideoInput from "./components/VideoInput";
import TranscriptConcepts from "./components/TranscriptConcepts";
import QuestionGeneration from "./components/QuestionGeneration";
import PracticeTest from "./components/PracticeTest";
import PerformanceFeedback from "./components/PerformanceFeedback";
import CLIMode from "./components/CLIMode";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "video-input", Component: VideoInput },
      { path: "transcript", Component: TranscriptConcepts },
      { path: "questions", Component: QuestionGeneration },
      { path: "practice", Component: PracticeTest },
      { path: "performance", Component: PerformanceFeedback },
      { path: "cli", Component: CLIMode },
    ],
  },
]);
