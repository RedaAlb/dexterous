import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { NEWS_ARTICLES } from '../data/siteContent';

type NewsFilter = 'All' | 'News' | 'Fundraising';

export const NewsPage: React.FC = () => {
  const [filter, setFilter] = useState<NewsFilter>('All');

  const filtered =
    filter === 'All'
      ? NEWS_ARTICLES
      : NEWS_ARTICLES.filter((a) => a.category === filter);

  return (
    <>
      <section className="subpage-hero">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'News' }]} />
          <div className="section-header-row" style={{ marginBottom: 0 }}>
            <div>
              <span className="eyebrow-pill">NEWS & MILESTONES</span>
              <h1>Stay Informed About Our Latest Advancements</h1>
              <p className="hero-lead" style={{ maxWidth: 640, marginBottom: 0 }}>
                Awards, non-dilutive grants, clinical collaborations, and international startup
                milestones as we bring variable-stiffness endoscopy to the operating room.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad section-tint">
        <div className="container">
          <div className="filter-bar">
            {(['All', 'News', 'Fundraising'] as NewsFilter[]).map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${filter === cat ? 'active' : ''}`}
                onClick={() => setFilter(cat)}
              >
                {cat === 'All'
                  ? `All Updates (${NEWS_ARTICLES.length})`
                  : `${cat} (${NEWS_ARTICLES.filter((a) => a.category === cat).length})`}
              </button>
            ))}
          </div>

          <div className="news-grid-3">
            {filtered.map((article) => (
              <article key={article.slug} className="news-card">
                <div className={`news-card-banner hue-${article.accentHue}`}>
                  <span className="news-banner-tag">{article.highlightTag}</span>
                  <span className="news-banner-date">{article.date}</span>
                </div>
                <div className="news-card-body">
                  <div className="news-meta-row">
                    <span className={`category-pill cat-${article.category.toLowerCase()}`}>
                      {article.category}
                    </span>
                    <span className="read-time">{article.readTime}</span>
                  </div>
                  <h3>{article.title}</h3>
                  <p>{article.summary}</p>
                  <Link to={`/news/${article.slug}`} className="news-read-link">
                    Read article
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
};
