{{-- Modal Preview Invoice Interaktif (Cetak & Download langsung dari dalam Preview) --}}
<div id="modal-invoice-preview" class="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-sm hidden items-center justify-center p-3 sm:p-6" onclick="closeInvoicePreview()">
    <div class="bg-white rounded-3xl w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-ivory-200" onclick="event.stopPropagation()">
        <div class="px-5 py-4 bg-navy-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div class="min-w-0">
                <span class="text-[10px] font-extrabold uppercase tracking-widest text-gold-400 block">Pratinjau Invoice Resmi</span>
                <h3 id="inv-preview-title" class="font-display text-lg font-bold truncate">Preview Invoice</h3>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="printInvoicePreview()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-extrabold transition shadow-xs">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
                    Cetak
                </button>
                <a id="inv-preview-download" href="#" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition shadow-xs">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                    Download
                </a>
                <a id="inv-preview-open" href="#" target="_blank" class="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition">
                    Tab Baru ↗
                </a>
                <button type="button" onclick="closeInvoicePreview()" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-rose-500/80 text-white text-xs font-bold transition">
                    Tutup ✕
                </button>
            </div>
        </div>
        <div class="flex-1 bg-slate-100 relative">
            <iframe id="inv-preview-frame" src="about:blank" class="w-full h-full border-0" title="Preview Invoice"></iframe>
        </div>
    </div>
</div>

<script>
function openInvoicePreview(url, title) {
    const modal = document.getElementById('modal-invoice-preview');
    const frame = document.getElementById('inv-preview-frame');
    const titleEl = document.getElementById('inv-preview-title');
    const dlLink = document.getElementById('inv-preview-download');
    const openLink = document.getElementById('inv-preview-open');
    if (!modal || !frame) return;

    const sep = url.includes('?') ? '&' : '?';
    frame.src = url + sep + 'embed=1';
    if (titleEl) titleEl.textContent = title || 'Preview Invoice Resmi';
    if (dlLink) dlLink.href = url + sep + 'download=1';
    if (openLink) openLink.href = url;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
}

function closeInvoicePreview() {
    const modal = document.getElementById('modal-invoice-preview');
    const frame = document.getElementById('inv-preview-frame');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
    if (frame) frame.src = 'about:blank';
    document.body.style.overflow = '';
}

function printInvoicePreview() {
    const frame = document.getElementById('inv-preview-frame');
    if (frame && frame.contentWindow) {
        frame.contentWindow.focus();
        frame.contentWindow.print();
    }
}

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        const modal = document.getElementById('modal-invoice-preview');
        if (modal && !modal.classList.contains('hidden')) {
            closeInvoicePreview();
        }
    }
});
</script>
