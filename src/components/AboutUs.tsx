import { motion } from 'motion/react';
import { 
  GraduationCap, Briefcase, Award, Users, BookOpen, 
  MapPin, Clock, Calendar, CheckCircle2, ChevronRight, Check
} from 'lucide-react';
import { biographicalData } from '../data';
import GithubShowcase from './GithubShowcase';

interface AboutUsProps {
  biographical?: typeof biographicalData;
}

export default function AboutUs({ biographical = biographicalData }: AboutUsProps) {
  return (
    <div className="relative pt-6 pb-12">
      {/* Visual background atmospheric elements */}
      <div className="absolute top-1/4 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-purple-500/5 blur-[120px]" />
      <div className="absolute bottom-1/4 left-0 -z-10 h-[450px] w-[450px] rounded-full bg-sky-500/5 blur-[100px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header Title */}
        <div className="space-y-2">
          <h4 className="text-xs font-mono tracking-widest text-sky-400 uppercase">Biographical Profile</h4>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            About Dr. Ashwin Singh Chouhan
          </h1>
          <p className="text-sm text-slate-400 max-w-xl leading-relaxed">
            Ph.D. Academician, Assistant Professor in Pharmacology, and committed pre-clinical researcher 
            investigating the chemical molecular pathways of North Indian desert flora.
          </p>
        </div>

        {/* Biography Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main detailed text block column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-glass rounded-xl p-6 sm:p-8 border border-white/5 space-y-6">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-tight">
                Academic Background & Mission
              </h2>
              {biographical.detailedBio.map((paragraph, index) => (
                <p key={index} className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Timelines Sections Block */}
            <div className="space-y-8">
              
              {/* Education timeline */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400">
                    <GraduationCap className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Educational Qualifications</h3>
                </div>

                <div className="space-y-4 border-l border-white/5 pl-4 ml-4">
                  {biographical.education.map((edu, idx) => (
                    <div key={idx} className="relative space-y-1">
                      {/* Ring indicator */}
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-sky-500 ring-4 ring-slate-950" />
                      <span className="text-[10px] font-mono text-sky-400 font-bold">{edu.year}</span>
                      <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {edu.degree}
                      </h4>
                      <p className="text-xs text-slate-400 font-semibold">{edu.major}</p>
                      <p className="text-xs text-slate-500 line-clamp-2 md:line-clamp-none italic max-w-2xl mt-0.5">
                        {edu.details}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Career path timeline */}
              <div className="space-y-4 pt-4">
                <div className="flex items-center space-x-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
                    <Briefcase className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Academic Deployments</h3>
                </div>

                <div className="space-y-4 border-l border-white/5 pl-4 ml-4">
                  {biographical.experience.map((work, idx) => (
                    <div key={idx} className="relative space-y-1">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-purple-500 ring-4 ring-slate-950" />
                      <span className="text-[10px] font-mono text-purple-400 font-bold">{work.period}</span>
                      <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {work.role}
                      </h4>
                      <p className="text-xs text-slate-400 font-semibold">{work.institution}</p>
                      <p className="text-xs text-slate-500 max-w-2xl mt-1 leading-normal">
                        {work.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Right sidebar column - memberships, research focus, awards */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Research Focus Interest List */}
            <div className="bg-glass rounded-xl p-6 border border-white/5 space-y-4">
              <h3 className="text-xs font-mono font-bold tracking-widest text-sky-400 uppercase">
                Core Investigations
              </h3>
              <ul className="space-y-3.5 text-xs text-slate-300">
                {biographical.interests.map((interest, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 font-normal">
                    <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{interest}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Academic Awards */}
            <div className="bg-glass rounded-xl p-6 border border-white/5 space-y-5">
              <h3 className="text-xs font-mono font-bold tracking-widest text-sky-400 uppercase">National Accomplishments</h3>
              <div className="space-y-4">
                {biographical.awards.map((award, idx) => (
                  <div key={idx} className="space-y-1 bg-white/5 rounded-lg p-3.5 border border-white/5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{award.title}</span>
                      <span className="text-[10px] font-mono text-amber-500 font-semibold">{award.year}</span>
                    </div>
                    <span className="block text-[10px] text-slate-400 font-semibold mt-0.5">{award.organization}</span>
                    <p className="text-[11px] text-slate-500 leading-normal mt-1.5">{award.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Professional Memberships */}
            <div className="bg-glass rounded-xl p-6 border border-white/5 space-y-4">
              <h3 className="text-xs font-mono font-bold tracking-widest text-sky-400 uppercase">Academic Memberships</h3>
              <ul className="space-y-3 text-xs text-slate-400">
                {biographical.memberships.map((member, idx) => (
                  <li key={idx} className="flex items-center space-x-2 text-slate-300 font-normal">
                    <ChevronRight className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    <span>{member}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </div>

        {/* Beautiful dynamic portfolio integration section */}
        <GithubShowcase />

      </div>
    </div>
  );
}
