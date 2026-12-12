import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { NEWS_ITEMS } from '../data/siteContent';

type NewsFilter = 'All' | 'News' | 'Fundraising';

export const NewsPage: React.FC = () => {
  const [filter, setFilter] = useState<NewsFilter>('All');

  const newsCount = NEWS_ITEMS.filter((n) => n.category === 'News').length;
  const fundraisingCount = NEWS_ITEMS.filter((n) => n.category === 'Fundraising').length;
  const items =
    filter === 'All' ? NEWS_ITEMS : NEWS_ITEMS.filter((n) => n.category === filter);

  return (
    <>
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'News' }]} />
          <div className="page-header-inner">
            <span className="eyebrow">News</span>
            <h1>Stay informed about our latest advancements and news</h1>
          </div>
        </div>
      </section>

      <section className="band band-no-border" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="underline-tabs" role="tablist" aria-label="Filter news by category">
            {(
              [
                { id: 'All', label: `All (${NEWS_ITEMS.length})` },
                { id: 'News', label: `News (${newsCount})` },
                { id: 'Fundraising', label: `Fundraising (${fundraisingCount})` },
              ] as { id: NewsFilter; label: string }[]
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={filter === cat.id}
                className={`underline-tab ${filter === cat.id ? 'active' : ''}`}
                onClick={() => setFilter(cat.id)}
              >
                {cat.label}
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
