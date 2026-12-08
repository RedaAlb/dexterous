import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { NEWS_ITEMS } from '../data/siteContent';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const article = NEWS_ITEMS.find((n) => n.slug === slug) ?? NEWS_ITEMS[0];
  const moreNews = NEWS_ITEMS.filter((n) => n.slug !== article.slug).slice(0, 3);

  useEffect(() => {
    document.title = `${article.title} | Dexterous Endoscopes`;
    return () => {
      document.title = 'Dexterous Endoscopes | Variable Stiffness ENTscopes';
    };
  }, [article.title]);

  return (
    <>
      <section className="page-header-band">
        <div className="container container-narrow">
          <PageBreadcrumb
            items={[
              { label: 'News', to: '/news' },
              { label: article.category },
            ]}
          />
          <span className="eyebrow">{article.category}</span>
          <h1>{article.title}</h1>
          {article.summary && (
            <p className="lead" style={{ marginBottom: 32 }}>
              {article.summary}
            </p>
          )}

          <div className="editorial-photo-frame" style={{ marginBottom: 32 }}>
            <img src={article.image} alt={article.imageAlt} />
          </div>

          <div className="hero-actions">
            <a
              href={article.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
            >
              Read full article on dexterousendoscopes.com
              <ArrowUpRight size={15} />
            </a>
            <Link to="/news" className="btn-secondary">
              <ArrowLeft size={15} />
              All news
            </Link>
          </div>
        </div>
      </section>

      <section className="band band-alabaster">
        <div className="container">
          <div className="section-head-flex">
            <h2>More news</h2>
            <Link to="/news" className="text-link">
              All news
            </Link>
          </div>
          <div className="news-photo-grid">
            {moreNews.map((item) => (
              <Link
                key={item.slug}
                to={`/news/${item.slug}`}
                className="news-photo-card"
              >
                <div className="news-photo-thumb">
                  <img src={item.image} alt={item.imageAlt} loading="lazy" />
                </div>
                <div className="news-photo-meta">
                  <span
                    className={`editorial-cat ${
                      item.category === 'Fundraising' ? 'is-fundraising' : ''
                    }`}
                  >
                    {item.category}
                  </span>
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
