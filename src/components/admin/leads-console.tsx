"use client";

import { Check, Copy, PlusCircle, RefreshCw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import type { OrderLeadCartItem, OrderLeadStatus } from "@/db/schema";

export interface OrderLeadItem {
  id: string;
  venueName: string;
  firstName?: string | null;
  lastName?: string | null;
  contact: string;
  city?: string | null;
  address?: string | null;
  quantity: string;
  items?: OrderLeadCartItem[] | null;
  totalMdl?: number | null;
  comment: string | null;
  status: OrderLeadStatus;
  createdAt: string;
}

const STATUS_LABELS: Record<OrderLeadStatus, string> = {
  new: "Новая",
  in_progress: "В работе",
  done: "Выполнена",
};

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function LeadsConsole({
  initialLeads,
  adminBasePath,
}: {
  initialLeads: OrderLeadItem[];
  adminBasePath: string;
}) {
  const router = useRouter();
  const [leads, setLeads] = useState<OrderLeadItem[]>(initialLeads);
  const [filter, setFilter] = useState<"all" | OrderLeadStatus>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [convertError, setConvertError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === "all") return leads;
    return leads.filter((l) => l.status === filter);
  }, [leads, filter]);

  const counts = useMemo(() => {
    return {
      all: leads.length,
      new: leads.filter((l) => l.status === "new").length,
      in_progress: leads.filter((l) => l.status === "in_progress").length,
      done: leads.filter((l) => l.status === "done").length,
    };
  }, [leads]);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/leads", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { leads: OrderLeadItem[] };
        setLeads(data.leads);
      }
    } finally {
      setRefreshing(false);
    }
  }

  async function handleStatusChange(id: string, nextStatus: OrderLeadStatus) {
    const prev = leads;
    setLeads((cur) =>
      cur.map((l) => (l.id === id ? { ...l, status: nextStatus } : l))
    );
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      setLeads(prev);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Удалить заявку?")) return;
    const res = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLeads((cur) => cur.filter((l) => l.id !== id));
    }
  }

  async function copyContact(id: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  async function handleConvertLead(id: string) {
    setConvertingId(id);
    setConvertError(null);
    try {
      const res = await fetch(`/api/admin/leads/${id}/convert`, {
        method: "POST",
      });
      const data = (await res.json().catch(() => ({}))) as {
        venueId?: string;
        error?: string;
      };
      if (!res.ok || !data.venueId) {
        setConvertError(data.error || "Не удалось создать заведение.");
        setConvertingId(null);
        return;
      }
      router.push(`${adminBasePath}/venues/${data.venueId}`);
      router.refresh();
    } catch {
      setConvertError("Сетевая ошибка при создании заведения.");
      setConvertingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-dashed border-graphite">
        <div>
          <span className="index-eyebrow mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
            INBOUND ORDER LEADS
          </span>
          <h1 className="index-heading text-paper">Заявки с сайта</h1>
          <p className="text-[14px] text-steel mt-1">
            Входящие запросы на изготовление NFC/QR-табличек из формы на
            главной странице.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="index-pill-btn-muted shrink-0"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          <span>Обновить</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "all", label: `Все (${counts.all})` },
            { id: "new", label: `Новые (${counts.new})` },
            { id: "in_progress", label: `В работе (${counts.in_progress})` },
            { id: "done", label: `Выполнены (${counts.done})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-2 border border-dashed font-mono text-[11px] uppercase cursor-pointer ${
              filter === tab.id
                ? "border-paper bg-carbon text-paper"
                : "border-graphite text-steel hover:text-paper"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {convertError ? (
        <div className="border border-dashed border-paper/60 bg-carbon px-3.5 py-2.5 font-mono text-[12px] text-paper">
          {convertError}
        </div>
      ) : null}

      {/* Leads List */}
      {filtered.length === 0 ? (
        <div className="bg-carbon index-dashed-void p-10 text-center font-mono text-[12px] text-steel">
          {leads.length === 0
            ? "Пока нет входящих заявок."
            : "В этом статусе заявок нет."}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => (
            <div
              key={lead.id}
              className="bg-carbon index-dashed-void p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[18px] font-bold tracking-[-0.01em] text-paper">
                    {lead.venueName}
                  </span>
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 border border-dashed border-periwinkle text-periwinkle">
                    {lead.quantity} шт.
                  </span>
                  {typeof lead.totalMdl === "number" && lead.totalMdl > 0 ? (
                    <span className="font-mono text-[10px] uppercase px-2 py-0.5 border border-dashed border-paper/60 text-paper">
                      {lead.totalMdl} MDL
                    </span>
                  ) : null}
                  <span className="font-mono text-[11px] text-steel">
                    {fmtDate(lead.createdAt)}
                  </span>
                </div>

                {(lead.firstName || lead.lastName || lead.city || lead.address) ? (
                  <div className="text-[12px] text-ash font-mono flex flex-wrap gap-x-3 gap-y-1">
                    {(lead.firstName || lead.lastName) ? (
                      <span>
                        {[lead.firstName, lead.lastName].filter(Boolean).join(" ")}
                      </span>
                    ) : null}
                    {(lead.city || lead.address) ? (
                      <span className="text-steel">
                        {[lead.city, lead.address].filter(Boolean).join(", ")}
                      </span>
                    ) : null}
                  </div>
                ) : null}

                {lead.items && lead.items.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {lead.items.map((item, idx) => (
                      <span
                        key={`${lead.id}-it-${idx}`}
                        className="border border-dashed border-graphite bg-void px-2 py-0.5 font-mono text-[10px] text-ash"
                      >
                        {item.title} ({item.shape === "round" ? "Ø6см" : "6×6см"}) ×{" "}
                        {item.quantity} @ {item.unitPriceMdl} лей
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="flex items-center gap-2 font-mono text-[13px] text-paper">
                  <span>{lead.contact}</span>
                  <button
                    type="button"
                    onClick={() => copyContact(lead.id, lead.contact)}
                    className="text-steel hover:text-paper cursor-pointer"
                    title="Копировать контакт"
                  >
                    {copiedId === lead.id ? (
                      <Check size={14} className="text-periwinkle" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </div>

                {lead.comment ? (
                  <p className="text-[13px] text-ash leading-[1.5]">
                    {lead.comment}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-dashed border-void">
                <button
                  type="button"
                  disabled={convertingId === lead.id}
                  onClick={() => handleConvertLead(lead.id)}
                  className="index-pill-btn text-[11px] py-1.5 px-3"
                >
                  <PlusCircle size={13} />
                  <span>
                    {convertingId === lead.id
                      ? "Создание..."
                      : "Создать заведение"}
                  </span>
                </button>

                <div className="inline-flex border border-dashed border-graphite bg-void p-0.5">
                  {(["new", "in_progress", "done"] as OrderLeadStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStatusChange(lead.id, st)}
                        className={`px-2.5 py-1 font-mono text-[10px] uppercase cursor-pointer transition-colors ${
                          lead.status === st
                            ? "bg-carbon text-paper"
                            : "text-steel hover:text-paper"
                        }`}
                      >
                        {STATUS_LABELS[st]}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(lead.id)}
                  className="p-2 border border-dashed border-graphite text-steel hover:text-paper hover:border-paper cursor-pointer"
                  title="Удалить заявку"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
