"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Edit2, ExternalLink, Plus, Trash2 } from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminCompactBtn,
  adminDangerIconBtn,
  adminDarkBtn,
  AdminEmptyState,
  adminIconBtn,
  adminInputClass,
  AdminModal,
  AdminPageHeader,
  adminSecondaryBtn,
  adminSelectClass,
  adminTabClass,
  adminTextareaClass,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { translateStatus } from "@/lib/i18n";
import { useUiStore } from "@/store/ui";

interface JournalRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  publishedDate: string;
  imageUrl: string;
  featured: boolean;
  status: string;
  body: { type: "paragraph" | "heading" | "quote"; text: string }[];
}

interface TestimonialRow {
  id: string;
  quote: string;
  author: string;
  location: string;
  pieceName: string;
  rating: number;
  isPublished: boolean;
}

interface FaqRow {
  id: string;
  category: string;
  question: string;
  answer: string;
  isPublished: boolean;
}

export default function AdminContentPage() {
  const { dict, f } = useI18n();
  const cms = dict.admin.content;
  const pushToast = useUiStore((s) => s.pushToast);
  const [tab, setTab] = useState<"journal" | "testimonials" | "faqs">(
    "journal",
  );
  const [journal, setJournal] = useState<JournalRow[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Journal Modal
  const [journalModal, setJournalModal] = useState(false);
  const [editId, setEditId] = useState<string | undefined>();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Atelier Notes");
  const [readTime, setReadTime] = useState("5 min read");
  const [imageUrl, setImageUrl] = useState("/images/rooms/living-room.jpg");
  const [excerpt, setExcerpt] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [saving, setSaving] = useState(false);

  // Testimonial Modal
  const [testModal, setTestModal] = useState(false);
  const [quote, setQuote] = useState("");
  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState("Kigali");
  const [pieceName, setPieceName] = useState("");

  // FAQ Modal
  const [faqModal, setFaqModal] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{
        journalPosts: JournalRow[];
        testimonials: TestimonialRow[];
        faqs: FaqRow[];
      }>("/api/admin/content");
      setJournal(res.journalPosts);
      setTestimonials(res.testimonials);
      setFaqs(res.faqs);
    } catch (err) {
      pushToast({
        title: cms.toastLoadError,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [pushToast, cms.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  const openNewJournal = () => {
    setEditId(undefined);
    setTitle("");
    setCategory("Atelier Notes");
    setReadTime("5 min read");
    setImageUrl("/images/rooms/living-room.jpg");
    setExcerpt("");
    setBodyText("");
    setFeatured(false);
    setStatus("published");
    setJournalModal(true);
  };

  const openEditJournal = (row: JournalRow) => {
    setEditId(row.id);
    setTitle(row.title);
    setCategory(row.category);
    setReadTime(row.readTime);
    setImageUrl(row.imageUrl);
    setExcerpt(row.excerpt);
    setBodyText(
      row.body
        .map((b) =>
          b.type === "heading"
            ? `## ${b.text}`
            : b.type === "quote"
              ? `> ${b.text}`
              : b.text,
        )
        .join("\n\n"),
    );
    setFeatured(row.featured);
    setStatus(row.status === "draft" ? "draft" : "published");
    setJournalModal(true);
  };

  const handleSaveJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch("/api/admin/content", {
        method: "POST",
        body: JSON.stringify({
          entity: "journal",
          id: editId,
          title,
          category,
          readTime,
          imageUrl,
          excerpt,
          bodyText,
          featured,
          status,
        }),
      });
      pushToast({
        title: editId ? cms.toastArticleSaved : cms.toastArticlePublished,
        description: title,
        variant: "success",
      });
      setJournalModal(false);
      await load();
    } catch (err) {
      pushToast({
        title: dict.admin.productEditor.toastSaveFailed,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch("/api/admin/content", {
        method: "POST",
        body: JSON.stringify({
          entity: "testimonial",
          quote,
          author,
          location,
          pieceName,
          isPublished: true,
        }),
      });
      pushToast({ title: cms.toastStoryAdded, variant: "success" });
      setTestModal(false);
      setQuote("");
      setAuthor("");
      setPieceName("");
      await load();
    } catch (err) {
      pushToast({
        title: dict.admin.productEditor.toastSaveFailed,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch("/api/admin/content", {
        method: "POST",
        body: JSON.stringify({
          entity: "faq",
          question,
          answer,
          isPublished: true,
        }),
      });
      pushToast({ title: cms.toastFaqAdded, variant: "success" });
      setFaqModal(false);
      setQuestion("");
      setAnswer("");
      await load();
    } catch (err) {
      pushToast({
        title: dict.admin.productEditor.toastSaveFailed,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entity: string, id: string) => {
    await adminFetch(`/api/admin/content?entity=${entity}&id=${id}`, {
      method: "DELETE",
    });
    pushToast({ title: cms.toastRemoved, variant: "info" });
    await load();
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow={cms.eyebrow}
        title={cms.title}
        description={cms.desc}
        actions={
          tab === "journal" ? (
            <button
              type="button"
              onClick={openNewJournal}
              className={adminDarkBtn}
            >
              <Plus size={13} aria-hidden="true" /> {cms.newJournal}
            </button>
          ) : tab === "testimonials" ? (
            <button
              type="button"
              onClick={() => setTestModal(true)}
              className={adminDarkBtn}
            >
              <Plus size={13} aria-hidden="true" /> {cms.addTestimonial}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setFaqModal(true)}
              className={adminDarkBtn}
            >
              <Plus size={13} aria-hidden="true" /> {cms.addFaq}
            </button>
          )
        }
      />

      <div
        className="mb-5 flex flex-wrap gap-1.5 border-b border-border-default pb-3"
        role="tablist"
        aria-label={cms.title}
      >
        {(
          [
            ["journal", f(cms.tabJournal, { count: journal.length })],
            [
              "testimonials",
              f(cms.tabTestimonials, { count: testimonials.length }),
            ],
            ["faqs", f(cms.tabFaqs, { count: faqs.length })],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={adminTabClass(tab === k)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-[13px] text-fg-muted">
          {dict.common.loading}
        </div>
      ) : null}

      {!loading && tab === "journal" ? (
        <div className="overflow-x-auto border border-border-default bg-bg-card">
          <table className="w-full min-w-[720px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                <th className="px-4 py-3">{cms.colStory}</th>
                <th className="px-4 py-3">{cms.colCategory}</th>
                <th className="px-4 py-3">{cms.colDate}</th>
                <th className="px-4 py-3">{dict.common.status}</th>
                <th className="px-4 py-3 text-right">{dict.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {journal.map((post) => (
                <tr key={post.id} className="hover:bg-bg-hover/65">
                  <td className="px-4 py-3">
                    <p className="font-medium text-fg-primary">{post.title}</p>
                    <p className="line-clamp-1 max-w-md text-[11px] text-fg-muted">
                      {post.excerpt}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[11.5px] text-accent">
                    {post.category}
                  </td>
                  <td className="px-4 py-3 text-[11.5px] text-fg-muted">
                    {post.publishedDate}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={post.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/journal/${post.slug}`}
                        target="_blank"
                        aria-label={post.title}
                        className={adminIconBtn}
                      >
                        <ExternalLink size={11} aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditJournal(post)}
                        className={adminCompactBtn}
                      >
                        <Edit2 size={11} aria-hidden="true" />{" "}
                        {dict.common.edit}
                      </button>
                      <button
                        type="button"
                        aria-label={`${dict.common.delete}: ${post.title}`}
                        onClick={() => void handleDelete("journal", post.id)}
                        className={adminDangerIconBtn}
                      >
                        <Trash2 size={12} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {!loading && tab === "testimonials" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="border border-border-default bg-bg-card p-5"
            >
              <p className="font-display text-lg leading-snug text-fg-primary">
                “{t.quote}”
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 text-[11px] text-fg-muted">
                <span>
                  <strong className="text-fg-primary">{t.author}</strong> ·{" "}
                  {t.location} ({t.pieceName})
                </span>
                <button
                  type="button"
                  aria-label={`${dict.common.remove}: ${t.author}`}
                  onClick={() => void handleDelete("testimonial", t.id)}
                  className={adminDangerIconBtn}
                >
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {!loading && tab === "faqs" ? (
        <div className="space-y-3">
          {!faqs.length ? (
            <AdminEmptyState title={dict.common.noResults} description={cms.addFaq} />
          ) : (
            faqs.map((faq) => (
              <div
                key={faq.id}
                className="flex items-start justify-between gap-4 border border-border-default bg-bg-card p-4"
              >
                <div>
                  <p className="font-medium text-fg-primary">{faq.question}</p>
                  <p className="mt-1 text-[12px] text-fg-muted">{faq.answer}</p>
                </div>
                <button
                  type="button"
                  aria-label={`${dict.common.delete}: ${faq.question}`}
                  onClick={() => void handleDelete("faq", faq.id)}
                  className={`${adminDangerIconBtn} shrink-0`}
                >
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </div>
      ) : null}

      {/* Journal Modal */}
      <AdminModal
        open={journalModal}
        title={editId ? cms.editJournalTitle : cms.publishJournalTitle}
        onClose={() => setJournalModal(false)}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveJournal} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {cms.headline} *
            </span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`mt-1 ${adminInputClass}`}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {cms.colCategory}
              </span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {cms.readTime}
              </span>
              <input
                type="text"
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.common.status}
              </span>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "published" | "draft")
                }
                className={`mt-1 ${adminSelectClass}`}
              >
                <option value="published">
                  {translateStatus(dict, "published")}
                </option>
                <option value="draft">{translateStatus(dict, "draft")}</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {cms.coverUrl}
            </span>
            <input
              type="text"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className={`mt-1 ${adminInputClass}`}
            />
          </label>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {cms.excerpt} *
            </span>
            <textarea
              rows={2}
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className={`mt-1 ${adminTextareaClass}`}
            />
          </label>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {cms.articleBody}
            </span>
            <textarea
              rows={7}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              className={`mt-1 ${adminTextareaClass}`}
            />
          </label>
          <label className="flex items-center gap-2 text-[12px] text-fg-primary">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-accent"
            />
            {cms.featureJournal}
          </label>
          <div className="flex justify-end gap-2 border-t border-border-default pt-4">
            <button
              type="button"
              onClick={() => setJournalModal(false)}
              className={adminSecondaryBtn}
            >
              {dict.common.cancel}
            </button>
            <button type="submit" disabled={saving} className={adminDarkBtn}>
              {saving ? dict.common.saving : cms.saveEntry}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Testimonial Modal */}
      <AdminModal
        open={testModal}
        title={cms.addTestimonial}
        onClose={() => setTestModal(false)}
      >
        <form onSubmit={handleSaveTestimonial} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {cms.quoteLabel} *
            </span>
            <textarea
              rows={3}
              required
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className={`mt-1 ${adminTextareaClass}`}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {cms.collectorName} *
              </span>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {cms.cityLabel} *
              </span>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
          </div>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {cms.pieceCollected} *
            </span>
            <input
              type="text"
              required
              value={pieceName}
              onChange={(e) => setPieceName(e.target.value)}
              placeholder="Imanzi Bouclé Sofa"
              className={`mt-1 ${adminInputClass}`}
            />
          </label>
          <div className="flex justify-end gap-2 border-t border-border-default pt-4">
            <button
              type="button"
              onClick={() => setTestModal(false)}
              className={adminSecondaryBtn}
            >
              {dict.common.cancel}
            </button>
            <button type="submit" disabled={saving} className={adminDarkBtn}>
              {cms.publishStory}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* FAQ Modal */}
      <AdminModal
        open={faqModal}
        title={cms.addFaq}
        onClose={() => setFaqModal(false)}
      >
        <form onSubmit={handleSaveFaq} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {cms.questionLabel} *
            </span>
            <input
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className={`mt-1 ${adminInputClass}`}
            />
          </label>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {cms.answerLabel} *
            </span>
            <textarea
              rows={4}
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className={`mt-1 ${adminTextareaClass}`}
            />
          </label>
          <div className="flex justify-end gap-2 border-t border-border-default pt-4">
            <button
              type="button"
              onClick={() => setFaqModal(false)}
              className={adminSecondaryBtn}
            >
              {dict.common.cancel}
            </button>
            <button type="submit" disabled={saving} className={adminDarkBtn}>
              {cms.publishFaq}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
