import os

filepath = 'src/components/AdminDashboard.tsx'
with open(filepath, 'r') as f:
    content = f.read()

workflow_section = """
              {/* 6. Workflow Operasional */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <ListOrdered className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">6. Workflow Operasional</h3>
                      <p className="text-xs text-slate-400">Atur judul, deskripsi, dan langkah-langkah penerbitan.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-300 block text-xs">Judul Workflow</label>
                      <input
                        type="text"
                        value={cmsForm.workflowTitle || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, workflowTitle: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-amber-500/50"
                        placeholder="Contoh: 11 Tahap Mudah Menerbitkan Buku"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-300 block text-xs">Deskripsi Singkat</label>
                      <textarea
                        rows={2}
                        value={cmsForm.workflowDescription || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, workflowDescription: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-amber-500/50"
                        placeholder="Deskripsi workflow..."
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3 pt-4 border-t border-slate-800/50">
                    <label className="font-bold text-amber-300 block text-xs">Langkah-langkah Workflow</label>
                    {(cmsForm.workflowSteps || []).map((step, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                        <div className="flex gap-4">
                          <div className="space-y-1.5 w-16 shrink-0">
                            <label className="text-[10px] text-slate-500 font-bold uppercase">No</label>
                            <input
                              type="text"
                              value={step.number}
                              onChange={(e) => {
                                const newSteps = [...(cmsForm.workflowSteps || [])];
                                newSteps[idx].number = e.target.value;
                                setCmsForm({ ...cmsForm, workflowSteps: newSteps });
                              }}
                              className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                          </div>
                          <div className="space-y-1.5 flex-1">
                            <label className="text-[10px] text-slate-500 font-bold uppercase">Judul Langkah</label>
                            <input
                              type="text"
                              value={step.title}
                              onChange={(e) => {
                                const newSteps = [...(cmsForm.workflowSteps || [])];
                                newSteps[idx].title = e.target.value;
                                setCmsForm({ ...cmsForm, workflowSteps: newSteps });
                              }}
                              className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] text-slate-500 font-bold uppercase">Penanggung Jawab</label>
                          <input
                            type="text"
                            value={step.role}
                            onChange={(e) => {
                              const newSteps = [...(cmsForm.workflowSteps || [])];
                              newSteps[idx].role = e.target.value;
                              setCmsForm({ ...cmsForm, workflowSteps: newSteps });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] text-slate-500 font-bold uppercase">Deskripsi Detail</label>
                          <textarea
                            rows={2}
                            value={step.desc}
                            onChange={(e) => {
                              const newSteps = [...(cmsForm.workflowSteps || [])];
                              newSteps[idx].desc = e.target.value;
                              setCmsForm({ ...cmsForm, workflowSteps: newSteps });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

"""

target = "              {/* 5. Live Website Preview Box */}"
if target in content:
    content = content.replace(target, workflow_section + target)
    with open(filepath, 'w') as f:
        f.write(content)
    print("Success")
else:
    print("Target not found")
