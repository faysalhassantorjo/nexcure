import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { Publication, ResearchArea, Researcher } from '@/src/types/research';

interface PublicationItemProps {
  publication: Publication;
  authors: Researcher[];
  area?: ResearchArea;
  showAbstractToggle?: boolean;
}

export function PublicationItem({
  publication,
  authors,
  area,
  showAbstractToggle = true,
}: PublicationItemProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 transition-colors hover:border-[#C5CFC7]">
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#69736D] mb-2">
        <span className="font-medium text-[#24352F]">{publication.type}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">{publication.year}</span>
        {area && (
          <>
            <span aria-hidden="true">·</span>
            <span>{area.shortTitle}</span>
          </>
        )}
        {publication.isDemoRecord && (
          <>
            <span aria-hidden="true">·</span>
            <span className="text-[#8A928D]">Sample Record</span>
          </>
        )}
      </div>

      <h3 className="text-lg font-medium text-[#28312D] leading-snug">
        {publication.title}
      </h3>

      <p className="mt-2 text-sm text-[#69736D]">
        {authors.map((author, idx) => (
          <React.Fragment key={author.id}>
            {idx > 0 && ', '}
            <Link
              to={`/researchers/${author.slug}`}
              className="text-[#28312D] hover:text-[#24352F] hover:underline"
            >
              {author.name}
            </Link>
          </React.Fragment>
        ))}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#69736D]">
        <span className="italic">{publication.venue}</span>
        {publication.doi && (
          <span className="font-mono tabular-nums text-[#8A928D]">
            DOI: {publication.doi}
          </span>
        )}
      </div>

      {expanded && (
        <p className="mt-4 pt-4 border-t border-[#E3E7E3] text-sm text-[#69736D] leading-relaxed">
          {publication.abstract}
        </p>
      )}

      <div className="mt-4 pt-3.5 border-t border-[#E3E7E3] flex flex-wrap items-center justify-between gap-3">
        {showAbstractToggle ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#69736D] hover:text-[#28312D] transition-colors"
          >
            <span>{expanded ? 'Hide abstract' : 'Read abstract'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        ) : (
          <span />
        )}
        <a
          href={publication.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24352F] hover:underline"
        >
          <span>View publication record</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
}
