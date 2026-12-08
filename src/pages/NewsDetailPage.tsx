import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { NEWS_ARTICLES } from '../data/siteContent';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const article = NEWS_ARTICLES.find((a) => a.slug === slug) ?? NEWS_ARTICLES[0];
  const related = NEWS_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  useEffect(() => {
    document.title = `${article.title} | Dexterous Endoscopes`;
    return () => {
      document.title = 'Dexterous Endoscopes | Variable Stiffness ENTscopes';
    };
  }, [article.title]);

  return (
    <>
      <section className="subpage-hero">
        <div className="container article-container">
          <PageBreadcrumb
            items={[
              { label: 'News', to: '/news' },
              { label: article.highlightTag },
            ]}
          />

          <div className="news-meta-row" style={{ marginBottom: 16 }}>
            <span className={`category-pill cat-${article.category.toLowerCase()}`}>
              {article.category}
            </span>
            <span className="read-time">Published {article.date}</span>
            <span className="read-time">· {article.readTime}</span>
          </div>

          <h1 className="article-title">{article.title}</h1>
          <p className="article-summary">{article.summary}</p>

          <div className={`article-hero-banner hue-${article.accentHue}`}>
            <span className="article-hero-kicker">DEXTEROUS ENDOSCOPES · MILESTONE</span>
            <div className="article-hero-tag">{article.highlightTag}</div>
            <span className="article-hero-date">{article.date}</span>
          </div>
        </div>
      </section>

      <section className="section-pad" style={{ paddingTop: 24 }}>
        <div className="container article-container">
          <div className="article-body">
            {article.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div className="article-takeaways">
            <h2>Key Highlights</h2>
            <ul>
              {article.keyTakeaways.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={17} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="article-footer-nav">
            <Link to="/news" className="btn-secondary">
              <ArrowLeft size={15} />
              Back to all news
            </Link>
            {article.sourceUrl && (
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                {article.sourceLabel ?? 'External announcement'}
                <ExternalLink size={15} />
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="section-pad section-tint">
        <div className="container">
          <div className="section-header-row">
            <h2>More from Dexterous Endoscopes</h2>
            <Link to="/news" className="btn-secondary">
              View archive
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="news-grid-3">
            {related.map((item) => (
              <article key={item.slug} className="news-card">
                <div className={`news-card-banner hue-${item.accentHue}`}>
                  <span className="news-banner-tag">{item.highlightTag}</span>
                  <span className="news-banner-date">{item.date}</span>
                </div>
                <div className="news-card-body">
                  <div className="news-meta-row">
                    <span className={`category-pill cat-${item.category.toLowerCase()}`}>
                      {item.category}
                    </span>
                    <span className="read-time">{item.readTime}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <Link to={`/news/${item.slug}`} className="news-read-link">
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
