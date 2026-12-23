import { ExternalLink, Globe } from 'lucide-react';

function renderInline(text) {
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code key={key++} className="ai-inline-code">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    } else {
      parts.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function AiMessageContent({ content }) {
  const lines = String(content || '').split('\n');
  const blocks = [];
  let listItems = [];

  const flushList = (keyBase) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`ul-${keyBase}`} className="ai-md-list">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }
    if (/^[-*]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*]\s+/, ''));
      return;
    }
    flushList(idx);
    if (line.startsWith('> ')) {
      blocks.push(
        <blockquote key={`bq-${idx}`} className="ai-md-quote">
          {renderInline(line.slice(2))}
        </blockquote>
      );
      return;
    }
    if (/^#{1,3}\s+/.test(line)) {
      blocks.push(
        <h4 key={`h-${idx}`} className="ai-md-heading">
          {renderInline(line.replace(/^#{1,3}\s+/, ''))}
        </h4>
      );
      return;
    }
    blocks.push(
      <p key={`p-${idx}`} className="ai-md-p">
        {renderInline(line)}
      </p>
    );
  });

  flushList('end');
  return <div className="ai-md-body">{blocks}</div>;
}

export function AiSourcesList({ sources }) {
  if (!Array.isArray(sources) || sources.length === 0) return null;
  return (
    <div className="ai-sources">
      <div className="ai-sources-label">
        <Globe size={13} />
        <span>Onlayn manbalar:</span>
      </div>
      <div className="ai-sources-grid">
        {sources.map((src, idx) => (
          <a
            key={`${src.url}-${idx}`}
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ai-source-chip"
            title={src.snippet || src.url}
          >
            <span>{src.title || src.url}</span>
            <ExternalLink size={12} />
          </a>
        ))}
      </div>
    </div>
  );
}

export function formatProviderBadge(providerUsed) {
  if (!providerUsed) return '';
  if (providerUsed === 'gemini+search') return 'Gemini + Google Qidiruv';
  if (providerUsed === 'gemini') return 'Google Gemini';
  if (providerUsed === 'openai+search') return 'AI + Onlayn manba';
  if (providerUsed === 'openai') return 'OpenAI-mos AI';
  if (providerUsed === 'online_search') return 'Onlayn Wikipedia / Web';
  return providerUsed;
}
