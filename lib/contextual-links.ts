import type rehypeSanitize from 'rehype-sanitize';
import { siteUrl } from './site.mjs';

type Tree = ReturnType<ReturnType<typeof rehypeSanitize>>;
type Rule = { pattern: RegExp; target: string; fragment?: string };

const config = { pattern: /\bGodotenv and Viper\b/, target: 'godotenv-vs-viper-golang' };
const rules: Record<string, Rule[]> = {
  'building-scalable-microservices': [
    config,
    {
      pattern: /\bKubernetes deployments\b/,
      target: 'kubernetes-deployment-a-practical-guide-from-zero-to-production',
    },
    {
      pattern: /\bCircuit breakers\b/,
      target: 'resilient-llm-api-clients-go',
      fragment: '#circuit-breaker-fail-fast-instead-of-piling-up',
    },
  ],
  'kubernetes-deployment-a-practical-guide-from-zero-to-production': [config],
  'resilient-llm-api-clients-go': [
    { pattern: /\bbuilding microservices with Go\b/, target: 'building-scalable-microservices' },
  ],
  'mengapa-saya-mulai-serius-membangun-blog-pribadi': [
    { pattern: /\bReact\b/, target: 'react-performance-optimization' },
    { pattern: /\bKuriku\b/, target: 'kuriku-the-simple-lms' },
  ],
};

export function contextualLinks(slug: string, published: readonly { slug: string }[]) {
  return () => (tree: Tree) => {
    if (!Object.hasOwn(rules, slug)) return;
    const pending = new Map<string, Rule>();
    for (const rule of rules[slug]) {
      if (rule.target !== slug && published.some((p) => p.slug === rule.target)) {
        pending.set('/blog/' + rule.target, rule);
      }
    }

    // Collect eligible text first so even a later author-written link takes priority.
    type Nodes = Tree['children'];
    const prose: { siblings: Nodes; node: Extract<Nodes[number], { type: 'text' }> }[] = [];
    function visit(siblings: Nodes, inProse = false, blocked = false) {
      for (const node of siblings) {
        if (inProse && node.type === 'text') prose.push({ siblings, node });
        if (node.type !== 'element') continue;
        const tag = node.tagName;
        if (tag === 'a') {
          const url = URL.parse(String(node.properties.href ?? ''), siteUrl);
          if (url?.origin === siteUrl) pending.delete(url.pathname.replace(/\/$/, ''));
          continue;
        }
        const skip = blocked || /^(pre|code|h[1-6]|table|blockquote|kbd|del)$/.test(tag);
        visit(node.children, !skip && (inProse || tag === 'p' || tag === 'li'), skip);
      }
    }
    visit(tree.children);
    for (const [path, { pattern, fragment = '' }] of pending) {
      const i = prose.findIndex(({ node }) => pattern.test(node.value));
      if (i === -1) continue;
      const { siblings, node } = prose[i];
      const match = pattern.exec(node.value)!;
      const before = { type: 'text' as const, value: node.value.slice(0, match.index) };
      const after = { type: 'text' as const, value: node.value.slice(match.index + match[0].length) };
      siblings.splice(siblings.indexOf(node), 1, before, {
        type: 'element',
        tagName: 'a',
        properties: { href: path + fragment },
        children: [{ type: 'text', value: match[0] }],
      }, after);
      // Keep the surrounding prose available for other rules in the same paragraph.
      prose.splice(i, 1, { siblings, node: before }, { siblings, node: after });
    }
  };
}
