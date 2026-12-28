import type { Locale } from './locales';

export const uiCopy: Record<Locale, {
  home: string;
  blog: string;
  aiSaas: string;
  automation: string;
  troubleshooting: string;
  about: string;
  contact: string;
  editorial: string;
  explore: string;
  legal: string;
  affiliate: string;
  privacy: string;
  terms: string;
  language: string;
  theme: string;
  menu: string;
  skip: string;
  tagline: string;
}> = {
  es: {
    home: 'Inicio', blog: 'Blog', aiSaas: 'IA y SaaS', automation: 'Automatización',
    troubleshooting: 'Solución de problemas', about: 'Acerca de', contact: 'Contacto', editorial: 'Normas editoriales',
    explore: 'Explorar', legal: 'Legal', affiliate: 'Divulgación de afiliados',
    privacy: 'Política de privacidad', terms: 'Términos', language: 'Idioma',
    theme: 'Cambiar tema', menu: 'Abrir menú de navegación', skip: 'Saltar al contenido principal', tagline: 'Decisiones claras. Software más inteligente. Mejores negocios.',
  },
  'pt-BR': {
    home: 'Início', blog: 'Blog', aiSaas: 'IA e SaaS', automation: 'Automação',
    troubleshooting: 'Solução de problemas', about: 'Sobre', contact: 'Contato', editorial: 'Padrões editoriais',
    explore: 'Explorar', legal: 'Legal', affiliate: 'Divulgação de afiliados',
    privacy: 'Política de privacidade', terms: 'Termos', language: 'Idioma',
    theme: 'Alternar tema', menu: 'Abrir menu de navegação', skip: 'Pular para o conteúdo principal', tagline: 'Escolhas claras. Software mais inteligente. Negócios melhores.',
  },
  fr: {
    home: 'Accueil', blog: 'Blog', aiSaas: 'IA et SaaS', automation: 'Automatisation',
    troubleshooting: 'Dépannage', about: 'À propos', contact: 'Contact', editorial: 'Normes éditoriales',
    explore: 'Explorer', legal: 'Mentions légales', affiliate: 'Divulgation des liens affiliés',
    privacy: 'Politique de confidentialité', terms: 'Conditions', language: 'Langue',
    theme: 'Changer de thème', menu: 'Ouvrir le menu de navigation', skip: 'Passer au contenu principal', tagline: 'Des choix clairs. Des logiciels plus intelligents. De meilleures entreprises.',
  },
  de: {
    home: 'Startseite', blog: 'Blog', aiSaas: 'KI & SaaS', automation: 'Automatisierung',
    troubleshooting: 'Fehlerbehebung', about: 'Über uns', contact: 'Kontakt', editorial: 'Redaktionelle Standards',
    explore: 'Entdecken', legal: 'Rechtliches', affiliate: 'Affiliate-Hinweis',
    privacy: 'Datenschutzerklärung', terms: 'Nutzungsbedingungen', language: 'Sprache',
    theme: 'Darstellung wechseln', menu: 'Navigationsmenü öffnen', skip: 'Zum Hauptinhalt springen', tagline: 'Klare Entscheidungen. Intelligentere Software. Besseres Geschäft.',
  },
  ja: {
    home: 'ホーム', blog: 'ブログ', aiSaas: 'AI・SaaS', automation: '自動化',
    troubleshooting: 'トラブルシューティング', about: '運営者情報', contact: 'お問い合わせ', editorial: '編集方針',
    explore: 'コンテンツ', legal: '法的情報', affiliate: 'アフィリエイト開示',
    privacy: 'プライバシーポリシー', terms: '利用規約', language: '言語',
    theme: 'テーマを切り替え', menu: 'ナビゲーションメニューを開く', skip: '本文へ移動', tagline: '明確な選択。よりスマートなソフトウェア。より良いビジネス。',
  },
};

export function getUiCopy(locale?: Locale) {
  return locale ? uiCopy[locale] : {
    home: 'Home', blog: 'Blog', aiSaas: 'AI & SaaS', automation: 'Automation',
    troubleshooting: 'Troubleshooting', about: 'About', contact: 'Contact', editorial: 'Editorial standards',
    explore: 'Explore', legal: 'Legal', affiliate: 'Affiliate disclosure',
    privacy: 'Privacy policy', terms: 'Terms', language: 'Language',
    theme: 'Switch theme', menu: 'Toggle navigation menu', skip: 'Skip to main content', tagline: 'Clear choices. Smarter software. Better business.',
  };
}
