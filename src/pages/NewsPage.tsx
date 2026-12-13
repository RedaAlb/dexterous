import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { NEWS_ITEMS } from '../data/siteContent';

type NewsFilter = 'All' | 'News' | 'Fundraising';

export const NewsPage: React.FC = () => {
  const [filter, setFilter] = useState<NewsFilter>('All');

  const items =
    filter === 'All' ? NEWS_ITEMS : NEWS_ITEMS.filter((n) => n.category === filter);

  return (
    <>
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'News' }]} />
          <div className="page-header-inner">
            <h1>Stay informed about our latest advancements and news</h1>
          </div>
        </div>
      </section>

      <section className="band band-no-border" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="underline-tabs" role="tablist" aria-label="Filter news by category">
            {(['All', 'News', 'Fundraising'] as NewsFilter[]).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                className={`underline-tab ${filter === cat ? 'active' : ''}`}
                onClick={() => setFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="news-photo-grid">
            {items.map((item) => (
              <Link
                key={item.slug}
                to={`/news/${item.slug}`}
                className="news-photo-card"
              >
                <div
                  className={`news-photo-thumb ${
                    item.imageFit === 'contain' ? 'is-contain' : ''
                  }`}
                >
                  <img src={item.image} alt={item.imageAlt} />
                </div>
                <div className="news-photo-meta">
                  <span
                    className={`editorial-cat ${
                      item.category === 'Fundraising' ? 'is-fundraising' : ''
                    }`}
                  >
                    {item.category}
                  </span>
                  {item.date && <span className="news-date">{item.date}</span>}
                </div>
                <h3 className="news-photo-title">{item.title}</h3>
                {item.summary && (
                  <p className="news-photo-summary">{item.summary}</p>
                )}
                <span className="news-photo-link">
                  Read more
                  <ArrowUpRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
};
