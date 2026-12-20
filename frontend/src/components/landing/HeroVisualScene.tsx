import React from 'react';
import {
  CloudUpload,
  Folder,
  Sparkles,
  Users,
  ChevronRight,
  Home,
  FileText,
  Plus,
  User,
} from 'lucide-react';
import { LandingCopy } from '../../data/landingTranslations';

interface HeroVisualSceneProps {
  copy: LandingCopy['hero'];
}

export const HeroVisualScene: React.FC<HeroVisualSceneProps> = ({ copy }) => {
  return (
    <div
      className="relative w-full max-w-[390px] sm:max-w-[560px] mx-auto lg:max-w-none h-[460px] sm:h-[496px] lg:h-[476px] xl:h-[492px] select-none"
      role="img"
      aria-label="Illustrative preview of the MediVault AI mobile Health Vault alongside a medical report, stethoscope, and Nepal Himalayan horizon"
    >
      {/* LAYER 1: Separately Managed Photographic Nepal Himalayan & Bokeh Foliage Backdrop */}
      {/* Smooth elliptical mask dissolves all 4 edges cleanly into the #FEFDFB page canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-4 sm:-left-10 sm:-right-8 lg:-left-12 lg:-right-10 -top-2 bottom-0 overflow-hidden"
        style={{
          maskImage:
            'radial-gradient(92% 88% at 62% 52%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.6) 76%, rgba(0,0,0,0) 99%)',
          WebkitMaskImage:
            'radial-gradient(92% 88% at 62% 52%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.6) 76%, rgba(0,0,0,0) 99%)',
        }}
      >
        <img
          src="/assets/hero/nepal-backdrop.jpg"
          alt=""
          loading="eager"
          decoding="async"
          className="w-full h-full object-cover object-[74%_44%] opacity-95"
        />
      </div>

      {/* LAYER 2: Pale Sage Circular Visual Element Behind Phone & Report */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[4%] sm:left-[12%] lg:left-[6%] xl:left-[8%] top-[10%] w-[240px] h-[240px] sm:w-[325px] sm:h-[325px] lg:w-[335px] lg:h-[335px] rounded-full bg-gradient-to-br from-[#D7ECE0] via-[#E3F3E8] to-[#F1FAF4]/90"
        style={{ zIndex: 10 }}
      />

      {/* LAYER 3: Tilted Medical Report Sheet Partly Positioned Behind the Phone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[1%] sm:left-[11%] lg:left-[4%] xl:left-[6%] top-[24%] sm:top-[26%] w-[142px] sm:w-[196px] lg:w-[202px] bg-white rounded-[12px] border border-[#E4ECE7] p-3 sm:p-[18px] shadow-[0_18px_36px_-10px_rgba(16,38,26,0.16)] -rotate-[11deg] origin-bottom-right"
        style={{ zIndex: 15 }}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 pb-2 sm:pb-2.5 mb-2 sm:mb-2.5 border-b border-[#ECF1EE]">
          <svg
            viewBox="0 0 18 18"
            className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7.2 2h3.6v5.2H16v3.6h-5.2V16H7.2v-5.2H2V7.2h5.2V2z"
              fill="#DC2626"
            />
          </svg>
          <span className="text-[10.5px] sm:text-[13px] font-bold text-[#252D31] tracking-tight truncate">
            {copy.reportSheetTitle}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="h-1.5 w-16 sm:w-20 rounded-full bg-[#DCE4DF]" />
            <div className="h-1.5 w-8 sm:w-10 rounded-full bg-[#E8EEEA]" />
          </div>
          <div className="h-1.5 w-4/5 rounded-full bg-[#EAEFEA]" />
          <div className="pt-2 space-y-2 border-t border-[#F1F5F2]">
            <div className="flex items-center justify-between">
              <div className="h-1.5 w-14 sm:w-16 rounded-full bg-[#D8E2DC]" />
              <div className="h-1.5 w-8 sm:w-10 rounded-full bg-[#CBE3D4]" />
            </div>
            <div className="flex items-center justify-between">
              <div className="h-1.5 w-16 sm:w-20 rounded-full bg-[#E2E8E4]" />
              <div className="h-1.5 w-7 sm:w-9 rounded-full bg-[#D8E2DC]" />
            </div>
            <div className="flex items-center justify-between">
              <div className="h-1.5 w-12 sm:w-14 rounded-full bg-[#E2E8E4]" />
              <div className="h-1.5 w-9 sm:w-11 rounded-full bg-[#CBE3D4]" />
            </div>
            <div className="flex items-center justify-between">
              <div className="h-1.5 w-14 sm:w-16 rounded-full bg-[#E8EDE9]" />
              <div className="h-1.5 w-8 sm:w-9 rounded-full bg-[#E2E8E4]" />
            </div>
          </div>
          <div className="pt-2 flex justify-end">
            <div className="h-1.5 w-12 sm:w-14 rounded-full bg-[#D3DDD7]" />
          </div>
        </div>
      </div>

      {/* LAYER 4: Photorealistic Dark-Emerald & Brushed-Steel Stethoscope in Foreground */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[3%] sm:left-[4%] lg:-left-[2%] xl:left-[0%] bottom-[12px] sm:bottom-[14px] w-[205px] sm:w-[285px] lg:w-[295px] xl:w-[310px]"
        style={{ zIndex: 24 }}
      >
        <img
          src="/assets/hero/stethoscope-prop.png"
          alt=""
          loading="eager"
          decoding="async"
          className="w-full h-auto drop-shadow-[0_8px_14px_rgba(14,32,22,0.16)]"
        />
      </div>

      {/* LAYER 5: Grounded Contact Shadow Directly Under Smartphone Base */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[10px] sm:bottom-[12px] right-[2%] sm:right-[11%] lg:right-[12%] xl:right-[14%] w-[235px] sm:w-[265px] lg:w-[265px] h-6 rounded-full bg-[#10261A]/28 blur-lg"
        style={{ zIndex: 26 }}
      />

      {/* LAYER 6: Tall, Sleek Modern Smartphone Mockup (Zero Text Truncation Across All Widths) */}
      <div
        className="absolute right-[2%] sm:right-[11%] lg:right-[12%] xl:right-[14%] top-[2px] w-[240px] min-[390px]:w-[252px] sm:w-[268px] lg:w-[266px] xl:w-[276px]"
        style={{
          zIndex: 30,
          transform: 'perspective(1350px) rotateY(-9deg) rotateX(3deg) rotateZ(1.4deg)',
        }}
      >
        {/* Brushed Titanium Outer Chassis + Realistic 3D Right Side Rail & Hardware Button */}
        <div
          className="relative rounded-[42px] p-[2.5px] bg-gradient-to-br from-[#9DA5AC] via-[#464E54] to-[#1D2226]"
          style={{
            boxShadow:
              '4px 2px 0 #7E878E, 7px 4px 0 #485056, 8px 5px 0 #262C30, 0 28px 50px -12px rgba(10, 28, 18, 0.36)',
          }}
        >
          {/* Side Power Button Detail on Right Titanium Edge */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[7px] top-[108px] w-[3px] h-[44px] rounded-r-sm bg-gradient-to-b from-[#929BA2] via-[#5D666D] to-[#343B40]"
          />

          {/* Slim Modern Glossy Black Display Bezel */}
          <div className="rounded-[39.5px] bg-[#0D1114] p-[5px]">
            {/* Bright High-Contrast App Screen Matching MediVault AI #FAF9F5 Matte Craft */}
            <div className="relative rounded-[35px] bg-[#FAF9F5] overflow-hidden border border-white/70 flex flex-col justify-between min-h-[428px] sm:min-h-[464px] lg:min-h-[448px] xl:min-h-[462px]">
              {/* Subtle Diagonal Glass Reflection Sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/35"
              />

              <div>
                {/* iOS Status Bar & Sleek Dynamic Island */}
                <div className="px-5 pt-2.5 pb-1.5 flex items-center justify-between text-[10.5px] font-bold text-[#1D2529]">
                  <span>9:41</span>
                  <div className="w-[64px] h-[16px] rounded-full bg-[#0D1114]" />
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span className="inline-flex items-end gap-[1.5px] h-2.5">
                      <span className="w-[2px] h-1 bg-[#1D2529] rounded-[1px]" />
                      <span className="w-[2px] h-1.5 bg-[#1D2529] rounded-[1px]" />
                      <span className="w-[2px] h-2 bg-[#1D2529] rounded-[1px]" />
                      <span className="w-[2px] h-2.5 bg-[#1D2529] rounded-[1px]" />
                    </span>
                    <span className="w-4 h-2.5 rounded-[2.5px] border border-[#1D2529] p-[1px] flex items-center">
                      <span className="w-full h-full bg-[#1D2529] rounded-[1px]" />
                    </span>
                  </div>
                </div>

                {/* App Brand Header */}
                <div className="px-4 pt-2 pb-2.5 flex items-center justify-center gap-2">
                  <svg viewBox="0 0 36 40" className="w-5 h-6 shrink-0" fill="none" aria-hidden="true">
                    <path
                      d="M18 2.2L4.2 8.2v11.1c0 8.9 5.85 16.85 13.8 19.3 7.95-2.45 13.8-10.4 13.8-19.3V8.2L18 2.2z"
                      fill="#0D8A4E"
                    />
                    <path
                      d="M18 2.2v36.4c7.95-2.45 13.8-10.4 13.8-19.3V8.2L18 2.2z"
                      fill="#076839"
                    />
                    <path
                      d="M15.6 12.2c0-.66.54-1.2 1.2-1.2h2.4c.66 0 1.2.54 1.2 1.2v4.4h4.4c.66 0 1.2.54 1.2 1.2v2.4c0 .66-.54 1.2-1.2 1.2h-4.4v4.4c0 .66-.54 1.2-1.2 1.2h-2.4c-.66 0-1.2-.54-1.2-1.2v-4.4h-4.4c-.66 0-1.2-.54-1.2-1.2v-2.4c0-.66.54-1.2 1.2-1.2h4.4v-4.4z"
                      fill="#FFFFFF"
                    />
                  </svg>
                  <span className="text-[14.5px] font-extrabold tracking-tight text-[#252D31]">
                    MediVault <span className="text-[#078353]">AI</span>
                  </span>
                </div>

                {/* Health Vault Cards List (Crisp Hairline Rows Matching Real Mobile App) */}
                <div className="px-3 sm:px-3.5 pt-1 pb-2 space-y-2">
                  <p className="text-[13px] font-bold text-[#1E2629] px-0.5 tracking-tight">
                    {copy.phoneHeader}
                  </p>

                  <div className="rounded-[18px] bg-[#EFEFE9]/90 border border-[#E0E5DF] p-1">
                    <div className="rounded-[14px] bg-white border border-[#E6ECE7] divide-y divide-[#F0F2EE] overflow-hidden">
                      {/* Row 1: Upload Report */}
                      <div className="flex items-center justify-between gap-2 px-2.5 sm:px-3 py-2.5">
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#EFF5F0] flex items-center justify-center text-[#075D30] shrink-0">
                            <CloudUpload className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] sm:text-[11.5px] font-semibold text-[#1E2629] leading-tight">
                              {copy.phoneUploadTitle}
                            </p>
                            <p className="text-[9.5px] sm:text-[10px] text-[#64737A] leading-tight mt-0.5">
                              {copy.phoneUploadSub}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[#9AA69F] shrink-0" />
                      </div>

                      {/* Row 2: My Records */}
                      <div className="flex items-center justify-between gap-2 px-2.5 sm:px-3 py-2.5">
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#EFF5F0] flex items-center justify-center text-[#075D30] shrink-0">
                            <Folder className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] sm:text-[11.5px] font-semibold text-[#1E2629] leading-tight">
                              {copy.phoneRecordsTitle}
                            </p>
                            <p className="text-[9.5px] sm:text-[10px] text-[#64737A] leading-tight mt-0.5">
                              {copy.phoneRecordsSub}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[#9AA69F] shrink-0" />
                      </div>

                      {/* Row 3: AI Summary */}
                      <div className="flex items-center justify-between gap-2 px-2.5 sm:px-3 py-2.5">
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#EFF5F0] flex items-center justify-center text-[#075D30] shrink-0">
                            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] sm:text-[11.5px] font-semibold text-[#1E2629] leading-tight">
                              {copy.phoneAiTitle}
                            </p>
                            <p className="text-[9.5px] sm:text-[10px] text-[#64737A] leading-tight mt-0.5">
                              {copy.phoneAiSub}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[#9AA69F] shrink-0" />
                      </div>

                      {/* Row 4: Share with Family */}
                      <div className="flex items-center justify-between gap-2 px-2.5 sm:px-3 py-2.5">
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#EFF5F0] flex items-center justify-center text-[#075D30] shrink-0">
                            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] sm:text-[11.5px] font-semibold text-[#1E2629] leading-tight">
                              {copy.phoneShareTitle}
                            </p>
                            <p className="text-[9.5px] sm:text-[10px] text-[#64737A] leading-tight mt-0.5">
                              {copy.phoneShareSub}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[#9AA69F] shrink-0" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom App Tab Bar */}
              <div className="bg-white border-t border-[#E8EFEA] px-3 pt-2 pb-2">
                <div className="grid grid-cols-5 items-end text-center">
                  <div className="flex flex-col items-center gap-0.5 text-[#077A46]">
                    <Home className="w-4 h-4 stroke-[2.2]" />
                    <span className="text-[8.5px] font-bold">{copy.phoneTabHome}</span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5 text-[#68767D]">
                    <FileText className="w-4 h-4" />
                    <span className="text-[8.5px] font-medium">{copy.phoneTabRecords}</span>
                  </div>
                  <div className="flex flex-col items-center -mt-3.5">
                    <div className="w-8 h-8 rounded-full bg-[#075D30] text-white flex items-center justify-center shadow-sm ring-2 ring-white">
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </div>
                    <span className="text-[8.5px] font-semibold text-[#076839] mt-0.5">
                      {copy.phoneTabUpload}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5 text-[#68767D]">
                    <Users className="w-4 h-4" />
                    <span className="text-[8.5px] font-medium">{copy.phoneTabSharing}</span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5 text-[#68767D]">
                    <User className="w-4 h-4" />
                    <span className="text-[8.5px] font-medium">{copy.phoneTabProfile}</span>
                  </div>
                </div>
                <div className="mt-1.5 mx-auto w-20 h-1 rounded-full bg-[#1D2529]/80" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
