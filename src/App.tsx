/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Ruler, 
  Layout, 
  ShoppingBag, 
  ChevronRight, 
  Camera, 
  Info,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeRoom } from './services/gemini';
import { RoomAnalysis } from './types';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<RoomAnalysis | null>(null);
  const [dimensions, setDimensions] = useState({ width: '', length: '', height: '' });
  const [showDimensionsInput, setShowDimensionsInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setAnalysis(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    try {
      const dims = dimensions.width && dimensions.length && dimensions.height 
        ? { 
            width: parseFloat(dimensions.width), 
            length: parseFloat(dimensions.length), 
            height: parseFloat(dimensions.height) 
          } 
        : undefined;
      
      const result = await analyzeRoom(image, dims);
      setAnalysis(result);
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("분석 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(price);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-black/5 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <Layout className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight uppercase">SpaceFit AI</h1>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <a href="#" className="hover:text-black/60 transition-colors">서비스 소개</a>
          <a href="#" className="hover:text-black/60 transition-colors">가구 카탈로그</a>
          <a href="#" className="hover:text-black/60 transition-colors">내 보관함</a>
        </nav>
        <button className="bg-black text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-black/80 transition-all">
          로그인
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          
          {/* Left Column: Upload & Controls */}
          <section className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-4xl font-bold leading-tight tracking-tighter">
                당신의 공간을 위한<br />
                <span className="text-emerald-600">완벽한 가구 배치</span>
              </h2>
              <p className="text-black/60 text-lg max-w-md">
                사진 한 장으로 시작하는 스마트 가구 컨설팅. AI가 공간을 분석하고 최적의 가구와 견적을 제안합니다.
              </p>
            </div>

            <div className="space-y-6">
              {/* Upload Area */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`relative aspect-video rounded-3xl border-2 border-dashed transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center gap-4
                  ${image ? 'border-transparent' : 'border-black/10 hover:border-emerald-500 bg-white hover:bg-emerald-50/30'}`}
              >
                {image ? (
                  <>
                    <img src={image} alt="Room" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Camera className="text-white w-12 h-12" />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                      <Upload className="text-emerald-600 w-8 h-8" />
                    </div>
                    <div className="text-center">
                      <p className="font-semibold">공간 사진 업로드</p>
                      <p className="text-sm text-black/40">클릭하거나 사진을 드래그하세요</p>
                    </div>
                  </>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              {/* Dimensions Toggle */}
              <div className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <Ruler className="text-blue-600 w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold">공간 치수 입력 (선택)</p>
                      <p className="text-xs text-black/40">더 정확한 배치를 위해 치수를 입력하세요</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowDimensionsInput(!showDimensionsInput)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${showDimensionsInput ? 'bg-emerald-500' : 'bg-black/10'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${showDimensionsInput ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>

                <AnimatePresence>
                  {showDimensionsInput && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="grid grid-cols-3 gap-3 pt-2"
                    >
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-black/40">가로 (m)</label>
                        <input 
                          type="number" 
                          value={dimensions.width}
                          onChange={(e) => setDimensions({...dimensions, width: e.target.value})}
                          placeholder="0.0"
                          className="w-full bg-black/5 border-none rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-black/40">세로 (m)</label>
                        <input 
                          type="number" 
                          value={dimensions.length}
                          onChange={(e) => setDimensions({...dimensions, length: e.target.value})}
                          placeholder="0.0"
                          className="w-full bg-black/5 border-none rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-black/40">높이 (m)</label>
                        <input 
                          type="number" 
                          value={dimensions.height}
                          onChange={(e) => setDimensions({...dimensions, height: e.target.value})}
                          placeholder="0.0"
                          className="w-full bg-black/5 border-none rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button 
                disabled={!image || isAnalyzing}
                onClick={runAnalysis}
                className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all
                  ${!image || isAnalyzing 
                    ? 'bg-black/5 text-black/20 cursor-not-allowed' 
                    : 'bg-black text-white hover:bg-black/90 shadow-lg shadow-black/10 active:scale-[0.98]'}`}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    공간 분석 중...
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-5 h-5" />
                    AI 컨설팅 시작하기
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Right Column: Results */}
          <section className="min-h-[600px]">
            <AnimatePresence mode="wait">
              {!analysis && !isAnalyzing && (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-[2rem] border border-black/5"
                >
                  <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6">
                    <Info className="text-emerald-600 w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">분석 결과가 여기에 표시됩니다</h3>
                  <p className="text-black/40 max-w-xs">
                    공간 사진을 업로드하고 AI 컨설팅을 시작하면 맞춤형 가구 배치 제안을 확인하실 수 있습니다.
                  </p>
                </motion.div>
              )}

              {isAnalyzing && (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center p-12 bg-white rounded-[2rem] border border-black/5"
                >
                  <div className="relative w-32 h-32 mb-8">
                    <div className="absolute inset-0 border-4 border-emerald-100 rounded-full" />
                    <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Layout className="text-emerald-500 w-12 h-12" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-4">공간을 스캔하고 있습니다</h3>
                  <div className="space-y-3 w-full max-w-xs">
                    {[
                      "공간 구조 파악 중...",
                      "조명 및 색감 분석 중...",
                      "최적의 가구 매칭 중...",
                      "실시간 견적 산출 중..."
                    ].map((text, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm text-black/60">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        {text}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {analysis && (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6"
                >
                  {/* Analysis Summary */}
                  <div className="bg-emerald-600 text-white p-8 rounded-[2rem] shadow-xl shadow-emerald-200 relative overflow-hidden">
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-5 h-5" />
                        <span className="text-sm font-bold uppercase tracking-widest opacity-80">분석 완료</span>
                      </div>
                      <h3 className="text-3xl font-bold mb-4">{analysis.roomType} 분석 결과</h3>
                      <p className="text-emerald-50/80 leading-relaxed">
                        {analysis.layoutAdvice}
                      </p>
                    </div>
                    <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
                  </div>

                  {/* Suggestions List */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                      <h4 className="font-bold text-lg flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5" />
                        추천 가구 리스트
                      </h4>
                      <span className="text-xs font-bold text-black/40 uppercase tracking-widest">
                        {analysis.suggestions.length}개의 가구 발견
                      </span>
                    </div>

                    <div className="grid gap-4">
                      {analysis.suggestions.map((item, idx) => (
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="bg-white p-5 rounded-2xl border border-black/5 hover:border-emerald-500/30 transition-all group shadow-sm"
                        >
                          <div className="flex gap-5">
                            <div className="w-24 h-24 bg-black/5 rounded-xl flex items-center justify-center overflow-hidden shrink-0">
                              {item.imageUrl ? (
                                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                              ) : (
                                <Layout className="text-black/10 w-8 h-8" />
                              )}
                            </div>
                            <div className="flex-1 space-y-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-[10px] font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                                    {item.category}
                                  </span>
                                  <h5 className="font-bold text-lg mt-1">{item.name}</h5>
                                </div>
                                <p className="font-bold text-emerald-600">{formatPrice(item.price)}</p>
                              </div>
                              <p className="text-sm text-black/50 line-clamp-2 leading-relaxed">
                                {item.description}
                              </p>
                              <div className="flex items-center gap-4 pt-1">
                                <div className="flex items-center gap-1 text-[10px] font-bold text-black/40">
                                  <Ruler className="w-3 h-3" />
                                  {item.dimensions.width}x{item.dimensions.depth}x{item.dimensions.height}cm
                                </div>
                                <button className="ml-auto text-xs font-bold flex items-center gap-1 group-hover:text-emerald-600 transition-colors">
                                  상세보기 <ChevronRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Total Estimate */}
                  <div className="bg-black text-white p-6 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white/40 uppercase tracking-widest">예상 총 견적</p>
                      <p className="text-2xl font-bold">
                        {formatPrice(analysis.suggestions.reduce((acc, curr) => acc + curr.price, 0))}
                      </p>
                    </div>
                    <button className="bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all">
                      전체 구매하기
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/5 py-12 px-6 mt-20 bg-white">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-black rounded flex items-center justify-center">
                <Layout className="text-white w-4 h-4" />
              </div>
              <h1 className="text-lg font-bold tracking-tight uppercase">SpaceFit AI</h1>
            </div>
            <p className="text-sm text-black/40 leading-relaxed">
              AI 기술을 통해 누구나 전문가 수준의 인테리어 컨설팅을 받을 수 있는 세상을 만듭니다.
            </p>
          </div>
          <div>
            <h5 className="font-bold mb-4">서비스</h5>
            <ul className="text-sm text-black/60 space-y-2">
              <li><a href="#" className="hover:text-black transition-colors">AI 공간 분석</a></li>
              <li><a href="#" className="hover:text-black transition-colors">가구 배치 제안</a></li>
              <li><a href="#" className="hover:text-black transition-colors">맞춤형 견적</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold mb-4">회사</h5>
            <ul className="text-sm text-black/60 space-y-2">
              <li><a href="#" className="hover:text-black transition-colors">소개</a></li>
              <li><a href="#" className="hover:text-black transition-colors">채용</a></li>
              <li><a href="#" className="hover:text-black transition-colors">문의하기</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold mb-4">뉴스레터</h5>
            <p className="text-sm text-black/40 mb-4">최신 인테리어 트렌드와 AI 소식을 받아보세요.</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Email" className="bg-black/5 border-none rounded-lg px-4 py-2 text-sm flex-1" />
              <button className="bg-black text-white px-4 py-2 rounded-lg text-sm font-bold">구독</button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-12 mt-12 border-t border-black/5 flex justify-between items-center text-[10px] font-bold text-black/20 uppercase tracking-widest">
          <p>© 2026 SpaceFit AI. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#">개인정보 처리방침</a>
            <a href="#">이용약관</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
