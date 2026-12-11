import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PageBreadcrumb } from '../components/SiteLayout';
import { NEWS_ITEMS } from '../data/siteContent';

type NewsFilter = 'All' | 'News' | 'Fundraising';

export const NewsPage: React.FC = () => {
  const [filter, setFilter] = useState<NewsFilter>('All');

  const items =
    filter === 'All' ? NEWS_ITEMS : NEWS_ITEMS.filter((n) => n.category === filter);

  const featured = items.slice(0, 3);
  const archive = items.slice(3);

  const countNews = NEWS_ITEMS.filter((n) => n.category === 'News').length;
  const countFunding = NEWS_ITEMS.filter((n) => n.category === 'Fundraising').length;

  return (
    <>
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'News' }]} />
          <div className="page-header-inner">
            <h1>
              Stay informed about our latest{' '}
              <span className="serif-accent">advancements</span> and news
            </h1>
          </div>
        </div>
      </section>

      <section className="band surface-white" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="filter-pills" role="tablist" aria-label="Filter news by category">
            {(
              [
                { id: 'All', label: `All (${NEWS_ITEMS.length})` },
                { id: 'News', label: `News (${countNews})` },
                { id: 'Fundraising', label: `Fundraising (${countFunding})` },
              ] as { id: NewsFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                className={`filter-pill ${filter === tab.id ? 'active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Top 3 Lead Stories */}
          <div className="news-featured-grid">
            {featured.map((item) => (
              <Link
                key={item.slug}
                to={`/news/${item.slug}`}
                className="news-featured-card"
              >
                <div
                  className={`news-thumb ${item.imageFit === 'contain' ? 'is-contain' : ''}`}
                >
                  <img src={item.image} alt={item.imageAlt} loading="lazy" />
                </div>
                <div className="news-meta-line">
                  <span
                    className={`news-cat ${
                      item.category === 'Fundraising' ? 'is-fundraising' : ''
                    }`}
                  >
                    {item.category}
                  </span>
                  {item.date && <span className="news-date">{item.date}</span>}
                </div>
                <h3 className="news-card-title">{item.title}</h3>
                {item.summary && <p className="news-card-summary">{item.summary}</p>}
                <span className="news-read-more">
                  <span>Read article</span>
                  <ArrowUpRight size={14} />
                </span>
              </Link>
            ))}
          </div>

          {/* Chronological Archive List */}
          {archive.length > 0 && (
            <div className="archive-section">
              <div className="archive-heading-row">
                <span className="eyebrow">Archive</span>
                <span className="eyebrow">{archive.length} earlier updates</span>
              </div>

              <div className="archive-list">
                {archive.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/news/${item.slug}`}
                    className="archive-row"
                  >
                    <span className="news-date">{item.date}</span>
                    <span
                      className={`news-cat ${
                        item.category === 'Fundraising' ? 'is-fundraising' : ''
                      }`}
                    >
                      {item.category}
                    </span>
                    <div>
                      <div className="archive-title">{item.title}</div>
                      {item.summary && <p className="archive-summary">{item.summary}</p>}
                    </div>
                    <div
                      className={`archive-thumb ${
                        item.imageFit === 'contain' ? 'is-contain' : ''
                      }`}
                    >
                      <img src={item.image} alt={item.imageAlt} loading="lazy" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
