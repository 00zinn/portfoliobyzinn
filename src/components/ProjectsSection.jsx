import React from 'react';
import { projectsData } from '../data/projects';
import { translations } from '../data/translations';
import { LangTypeText } from './LangTypeText';
import { ScrollReveal } from './ScrollReveal';
import { ProjectFolder } from './ProjectFolder';

export function ProjectsSection({ lang = 'vi', t = translations.vi }) {
  return (
    <section
      id="portfolio"
      className="relative overflow-x-clip py-24 sm:py-28 scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Clean Centered Header */}
        <ScrollReveal className="mx-auto mb-12 flex max-w-2xl flex-col items-center sm:mb-14">
          <h2 className="text-center font-display text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
            <LangTypeText text={t.projects.heading} />
          </h2>

          <p className="mt-4 text-center font-sans text-sm leading-relaxed text-[#999999] sm:text-base">
            <LangTypeText text={t.projects.subtitle} />
          </p>
        </ScrollReveal>

        {/* Interactive 3D GSAP Project Folder */}
        <ScrollReveal delay={0.12} className="flex w-full justify-center">
          <ProjectFolder
            projects={projectsData}
            lang={lang}
            labels={t.projects}
          />
        </ScrollReveal>
      </div>
    </section>
  );
}

export default ProjectsSection;
