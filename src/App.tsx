import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Briefcase, 
  FileText, 
  MessageSquare, 
  Send, 
  Loader2, 
  Sparkles, 
  Copy, 
  Check,
  RotateCcw,
  Info
} from "lucide-react";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import { generateRecruitmentMaterials, GenerationResult } from "@/src/lib/gemini";

export default function App() {
  const [rawNotes, setRawNotes] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!rawNotes.trim()) return;
    
    setIsGenerating(true);
    setResult(null);
    setErrorMessage(null);
    try {
      const data = await generateRecruitmentMaterials(rawNotes);
      setResult(data);
    } catch (error) {
      console.error(error);
      setErrorMessage(error instanceof Error ? error.message : "Something went wrong while generating materials.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleReset = () => {
    setRawNotes("");
    setResult(null);
    setErrorMessage(null);
  };

  const handleSampleNotes = () => {
    setErrorMessage(null);
    setRawNotes(`Senior Product Designer
- 5+ years in SaaS
- Strong Figma skills
- Experience with Design Systems
- Collaborative, works well with engineers
- Portfolio required
- Remote / New York
- Competitive salary + equity`);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Briefcase size={18} />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">RecruitFlow</h1>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 px-3 py-1">
              AI Powered
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* Input Section */}
          <div className="lg:col-span-5 space-y-6">
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-lg font-medium flex items-center gap-2">
                    <FileText size={18} className="text-blue-600" />
                    Role Requirements
                  </h2>
                  <p className="text-sm text-gray-500">Paste your raw notes, bullet points, or role thoughts below.</p>
                </div>
                <div className="flex items-center gap-2">
                  {!rawNotes && (
                    <Button variant="ghost" size="sm" onClick={handleSampleNotes} className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                      Try Sample
                    </Button>
                  )}
                  {rawNotes && (
                    <Button variant="ghost" size="sm" onClick={handleReset} className="text-gray-400 hover:text-red-500">
                      <RotateCcw size={14} className="mr-2" />
                      Reset
                    </Button>
                  )}
                </div>
              </div>
              
              <Card className="border-gray-200 shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                <Textarea
                  placeholder="e.g., Senior Frontend Engineer. Needs React, TypeScript, 5+ years experience. Must have led a team before. Remote friendly. Good at mentoring juniors..."
                  className="min-h-[400px] border-none focus-visible:ring-0 resize-none p-6 text-base leading-relaxed"
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                />
                <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Info size={14} />
                    <span>Gemini 3 Flash</span>
                  </div>
                  <Button 
                    onClick={handleGenerate} 
                    disabled={isGenerating || !rawNotes.trim()}
                    className="bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-200 transition-all active:scale-95"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 size={18} className="mr-2 animate-spin" />
                        Thinking...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} className="mr-2" />
                        Generate Materials
                      </>
                    )}
                  </Button>
                </div>
              </Card>

              {errorMessage && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <p className="font-medium">Generation failed</p>
                  <p className="mt-1 text-amber-800">{errorMessage}</p>
                </div>
              )}
            </section>

            {/* Tips Card */}
            <Card className="bg-blue-50/50 border-blue-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-blue-800">Pro Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-xs text-blue-700/80 space-y-2 list-disc pl-4">
                  <li>Mention specific tech stacks for better technical questions.</li>
                  <li>Include company culture keywords for tailored soft skills.</li>
                  <li>Specify seniority level to adjust the interview difficulty.</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Output Section */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!result && !isGenerating ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-gray-200 rounded-2xl bg-white/50"
                >
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-4">
                    <Sparkles size={32} />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">Ready to build your role?</h3>
                  <p className="text-gray-500 max-w-sm mt-2">
                    Enter your notes on the left and click generate to see the magic happen.
                  </p>
                </motion.div>
              ) : isGenerating ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 animate-pulse">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">AI is analyzing your requirements...</h4>
                      <p className="text-xs text-gray-500">Building the job description and interview guide...</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <Card className="border-gray-200">
                      <CardHeader>
                        <Skeleton className="h-6 w-1/3 mb-2" />
                        <Skeleton className="h-4 w-2/3" />
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                        <Separator />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-1/2" />
                      </CardContent>
                    </Card>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="h-full"
                >
                  <Tabs defaultValue="jd" className="w-full h-full flex flex-col">
                    <div className="mb-4">
                      <TabsList className="bg-gray-100 p-1 rounded-lg">
                        <TabsTrigger value="jd" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6">
                          Job Description
                        </TabsTrigger>
                        <TabsTrigger value="guide" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6">
                          Interview Guide
                        </TabsTrigger>
                      </TabsList>
                    </div>

                    <div className="flex-1 min-h-[600px]">
                      <TabsContent value="jd" className="mt-0 h-full">
                        <Card className="h-full border-gray-200 shadow-sm overflow-hidden flex flex-col">
                          <div className="px-8 pt-6 pb-0 flex items-center justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCopy(result?.jobDescription || "", "jd")}
                              className="h-9"
                            >
                              {copiedType === "jd" ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                              <span className="ml-2 hidden sm:inline">Copy JD</span>
                            </Button>
                          </div>
                          <ScrollArea className="flex-1 p-8 pt-6">
                            <div className="prose prose-blue max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-p:text-gray-600 prose-li:text-gray-600">
                              <ReactMarkdown>{result?.jobDescription || ""}</ReactMarkdown>
                            </div>
                          </ScrollArea>
                        </Card>
                      </TabsContent>

                      <TabsContent value="guide" className="mt-0 h-full">
                        <Card className="h-full border-gray-200 shadow-sm overflow-hidden flex flex-col">
                          <div className="px-8 pt-6 pb-0 flex items-center justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCopy(result?.interviewGuide || "", "guide")}
                              className="h-9"
                            >
                              {copiedType === "guide" ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                              <span className="ml-2 hidden sm:inline">Copy Guide</span>
                            </Button>
                          </div>
                          <ScrollArea className="flex-1 p-8 pt-6">
                            <div className="prose prose-blue max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-p:text-gray-600 prose-li:text-gray-600">
                              <ReactMarkdown>{result?.interviewGuide || ""}</ReactMarkdown>
                            </div>
                          </ScrollArea>
                        </Card>
                      </TabsContent>
                    </div>
                  </Tabs>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-100 bg-white/70">
        <div className="container mx-auto px-4 py-4 text-center">
          <p className="text-xs text-gray-400 tracking-wide">
            RecruitFlow
          </p>
        </div>
      </footer>
    </div>
  );
}
