import { useState, useEffect, useRef } from "react";
import { Terminal, ChevronRight, Copy, Check } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { toast } from "sonner";

const helpCommands = [
  { command: "l2p upload <file>", description: "Upload a video file for processing" },
  { command: "l2p link <url>", description: "Process video from URL" },
  { command: "l2p transcript", description: "Generate transcript from video" },
  { command: "l2p questions [difficulty]", description: "Generate practice questions (easy/medium/hard)" },
  { command: "l2p practice", description: "Start interactive practice session" },
  { command: "l2p stats", description: "View your learning statistics" },
  { command: "l2p help", description: "Show available commands" },
  { command: "l2p clear", description: "Clear the terminal" },
];

interface TerminalLine {
  type: "command" | "output" | "success" | "error" | "info";
  text: string;
  timestamp: string;
}

export default function CLIMode() {
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      type: "info",
      text: "Welcome to Learn2Practice CLI v1.0.0",
      timestamp: new Date().toLocaleTimeString(),
    },
    {
      type: "info",
      text: "Type 'help' to see available commands",
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const addLine = (type: TerminalLine["type"], text: string) => {
    setLines((prev) => [
      ...prev,
      { type, text, timestamp: new Date().toLocaleTimeString() },
    ]);
  };

  const processCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim().toLowerCase();

    if (!trimmedCmd) return;

    addLine("command", `$ ${cmd}`);

    if (trimmedCmd === "help") {
      addLine("output", "Available commands:");
      helpCommands.forEach((cmd) => {
        addLine("output", `  ${cmd.command.padEnd(30)} - ${cmd.description}`);
      });
    } else if (trimmedCmd === "clear") {
      setLines([]);
    } else if (trimmedCmd.startsWith("l2p upload")) {
      const file = trimmedCmd.split(" ")[2] || "video.mp4";
      addLine("info", `Uploading ${file}...`);
      setTimeout(() => {
        addLine("success", `✓ File uploaded successfully: ${file}`);
        addLine("info", "Run 'l2p transcript' to generate transcript");
      }, 1000);
    } else if (trimmedCmd.startsWith("l2p link")) {
      const url = trimmedCmd.split(" ")[2] || "https://youtube.com/...";
      addLine("info", `Processing video from ${url}...`);
      setTimeout(() => {
        addLine("success", "✓ Video loaded successfully");
        addLine("info", "Run 'l2p transcript' to generate transcript");
      }, 1000);
    } else if (trimmedCmd === "l2p transcript") {
      addLine("info", "Generating transcript...");
      setTimeout(() => {
        addLine("success", "✓ Transcript generated (2,847 words)");
        addLine("info", "Detected 8 key topics");
        addLine("output", "Topics: Machine Learning, Supervised Learning, Unsupervised Learning...");
        addLine("info", "Run 'l2p questions' to generate practice questions");
      }, 1500);
    } else if (trimmedCmd.startsWith("l2p questions")) {
      const difficulty = trimmedCmd.split(" ")[2] || "all";
      addLine("info", `Generating ${difficulty} questions...`);
      setTimeout(() => {
        addLine("success", "✓ Generated 10 practice questions");
        addLine("output", "  Easy: 3 questions");
        addLine("output", "  Medium: 4 questions");
        addLine("output", "  Hard: 3 questions");
        addLine("info", "Run 'l2p practice' to start practicing");
      }, 1200);
    } else if (trimmedCmd === "l2p practice") {
      addLine("info", "Starting interactive practice session...");
      setTimeout(() => {
        addLine("output", "Question 1/10 [Easy]");
        addLine("output", "What is Machine Learning?");
        addLine("output", "  A) A subset of AI that enables computers to learn from data");
        addLine("output", "  B) A programming language");
        addLine("output", "  C) A type of hardware");
        addLine("output", "  D) A database system");
        addLine("info", "(This is a demo - use the GUI for full interactive practice)");
      }, 800);
    } else if (trimmedCmd === "l2p stats") {
      addLine("info", "Loading statistics...");
      setTimeout(() => {
        addLine("output", "═══════════════════════════════════════");
        addLine("output", "  LEARNING STATISTICS");
        addLine("output", "═══════════════════════════════════════");
        addLine("output", "  Videos Analyzed:      34");
        addLine("output", "  Questions Completed:  582");
        addLine("output", "  Study Time:          24.5h");
        addLine("output", "  Average Score:        87%");
        addLine("output", "═══════════════════════════════════════");
        addLine("success", "✓ Keep up the great work!");
      }, 800);
    } else {
      addLine("error", `Command not found: ${trimmedCmd}`);
      addLine("info", "Type 'help' to see available commands");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      setCommandHistory((prev) => [...prev, input]);
      setHistoryIndex(-1);
      processCommand(input);
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex =
          historyIndex === -1
            ? commandHistory.length - 1
            : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = Math.min(commandHistory.length - 1, historyIndex + 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Command copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const lineColors = {
    command: "text-green-400",
    output: "text-gray-300",
    success: "text-green-400",
    error: "text-red-400",
    info: "text-blue-400",
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">CLI Mode</h1>
          <p className="text-gray-600">
            Command-line interface for power users and automation
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Terminal */}
          <div className="lg:col-span-2">
            <Card className="bg-gray-900 border-gray-700 overflow-hidden">
              <CardHeader className="bg-gray-800 border-b border-gray-700 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                      <Terminal size={16} />
                      <span className="text-sm font-mono">learn2practice-cli</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLines([])}
                    className="text-gray-400 hover:text-white"
                  >
                    Clear
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div
                  ref={scrollRef}
                  className="h-[500px] overflow-auto p-4 font-mono text-sm"
                  onClick={() => inputRef.current?.focus()}
                >
                  {lines.map((line, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`mb-1 ${lineColors[line.type]}`}
                    >
                      <span className="text-gray-600 mr-2 text-xs">
                        [{line.timestamp}]
                      </span>
                      {line.text}
                    </motion.div>
                  ))}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-green-400">$</span>
                    <form onSubmit={handleSubmit} className="flex-1">
                      <Input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="bg-transparent border-0 text-gray-300 p-0 focus-visible:ring-0 focus-visible:ring-offset-0 font-mono"
                        placeholder="Enter command..."
                        autoFocus
                      />
                    </form>
                  </div>
                  <div className="h-2"></div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Command Reference */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Commands</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[460px]">
                  <div className="space-y-2">
                    {helpCommands.map((cmd, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <code className="text-xs font-mono text-purple-600 block mb-1">
                              {cmd.command}
                            </code>
                            <p className="text-xs text-gray-600">
                              {cmd.description}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(cmd.command)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                          >
                            {copied ? (
                              <Check size={14} className="text-green-600" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Example Workflow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6"
        >
          <Card>
            <CardHeader>
              <CardTitle>Example Workflow</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm">
                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    <span className="text-green-400">$</span>
                    <div className="flex-1">
                      <code className="text-gray-300">
                        l2p link https://youtube.com/watch?v=example
                      </code>
                      <div className="text-blue-400 text-xs mt-1 ml-2">
                        → Process video from URL
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-green-400">$</span>
                    <div className="flex-1">
                      <code className="text-gray-300">l2p transcript</code>
                      <div className="text-blue-400 text-xs mt-1 ml-2">
                        → Generate transcript and detect topics
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-green-400">$</span>
                    <div className="flex-1">
                      <code className="text-gray-300">l2p questions medium</code>
                      <div className="text-blue-400 text-xs mt-1 ml-2">
                        → Generate medium difficulty questions
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-green-400">$</span>
                    <div className="flex-1">
                      <code className="text-gray-300">l2p practice</code>
                      <div className="text-blue-400 text-xs mt-1 ml-2">
                        → Start interactive practice session
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
