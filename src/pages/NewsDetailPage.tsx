import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { PageBreadcrumb } from '../components/SiteLayout';
import { NEWS_ITEMS } from '../data/siteContent';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const article = NEWS_ITEMS.find((n) => n.slug === slug) ?? NEWS_ITEMS[0];
  const moreNews = NEWS_ITEMS.filter((n) => n.slug !== article.slug).slice(0, 3);

  const externalLinks = Array.from(
    new Map(
      article.paragraphs
        .flatMap((p) => p.links)
        .filter((l) => l.href.startsWith('http'))
        .map((l) => [l.href, l])
    ).values()
  );

  useEffect(() => {
    document.title = `${article.title} | Dexterous Endoscopes`;
    return () => {
      document.title = 'Dexterous Endoscopes | Variable Stiffness ENTscopes';
    };
  }, [article.title]);

  return (
    <>
      <article className="page-header-band">
        <div className="container container-narrow">
          <PageBreadcrumb
            items={[
              { label: 'News', to: '/news' },
              { label: article.category },
            ]}
          />

          <div className="article-meta-bar">
            <span
              className={`news-cat ${
                article.category === 'Fundraising' ? 'is-fundraising' : ''
              }`}
            >
              {article.category}
            </span>
            {article.date && <span className="news-date">{article.date}</span>}
          </div>

          <h1>{article.title}</h1>

          {article.image && (
            <div
              className={`article-hero-photo ${
                article.imageFit === 'contain' ? 'is-contain' : ''
              }`}
            >
              <img src={article.image} alt={article.imageAlt} />
            </div>
          )}

          <div className="article-prose">
            {article.paragraphs.map((blk, i) => {
              if (blk.type === 'h2') return <h2 key={i}>{blk.text}</h2>;
              if (blk.type === 'h3' || blk.type === 'h4') return <h3 key={i}>{blk.text}</h3>;
              if (blk.type === 'blockquote') return <blockquote key={i}>{blk.text}</blockquote>;
              return <p key={i}>{blk.text}</p>;
            })}
          </div>

          {externalLinks.length > 0 && (
            <div className="article-sources">
              <span className="eyebrow">References</span>
              {externalLinks.map((lnk) => (
                <a
                  key={lnk.href}
                  href={lnk.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  <span>
                    {lnk.label.startsWith('http')
                      ? new URL(lnk.href).hostname.replace(/^www\./, '')
                      : lnk.label}
                  </span>
                  <ArrowUpRight size={14} />
                </a>
              ))}
            </div>
          )}

          <div style={{ marginTop: 40 }}>
            <Link to="/news" className="btn-secondary">
              <ArrowLeft size={15} />
              <span>All news</span>
            </Link>
          </div>
        </div>
      </article>

      <section className="band surface-mist">
        <div className="container">
          <div className="section-head-flex">
            <div>
              <span className="eyebrow">Continue reading</span>
              <h2>More updates</h2>
            </div>
            <Link to="/news" className="text-link">
              <span>All {NEWS_ITEMS.length} updates</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="news-featured-grid">
            {moreNews.map((item) => (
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
        </div>
      </section>
    </>
  );
};
