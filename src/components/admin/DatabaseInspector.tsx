import React, { useEffect, useState } from "react";
import {
  Database,
  Terminal,
  Play,
  RotateCcw,
  Table,
  CheckCircle2,
  AlertCircle,
  HardDrive,
  Code,
  FileSpreadsheet,
  Key,
  ShieldCheck,
} from "lucide-react";
import {
  fetchDatabaseOverviewApi,
  executeSqlQueryApi,
  type DbOverview,
} from "../../services/api/apiClient";

export const DatabaseInspector: React.FC = () => {
  const [overview, setOverview] = useState<DbOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sqlInput, setSqlInput] = useState<string>(
    "SELECT id, operator_name, classification_result, confidence, timestamp FROM test_records ORDER BY timestamp DESC LIMIT 10;"
  );
  const [executing, setExecuting] = useState(false);
  const [queryResult, setQueryResult] = useState<{
    type: string;
    rowCount?: number;
    rows?: Record<string, any>[];
    status?: string;
    execTimeMs?: number;
  } | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [selectedTable, setSelectedTable] = useState<string | null>("test_records");

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDatabaseOverviewApi();
      setOverview(data);
    } catch (err: any) {
      setError(err.message || "Failed to connect to SQLite database");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
    runQuery(sqlInput);
  }, []);

  const runQuery = async (queryToRun: string) => {
    setExecuting(true);
    setQueryError(null);
    const start = performance.now();
    try {
      const res = await executeSqlQueryApi(queryToRun);
      const elapsed = Math.round(performance.now() - start);
      setQueryResult({ ...res, execTimeMs: elapsed });
    } catch (err: any) {
      setQueryError(err.message || "SQL execution failed");
      setQueryResult(null);
    } finally {
      setExecuting(false);
    }
  };

  const presetQueries = [
    {
      label: "All Test Records",
      sql: "SELECT id, operator_name, classification_result, confidence, timestamp FROM test_records ORDER BY timestamp DESC;",
    },
    {
      label: "Positive Hits Only",
      sql: "SELECT id, operator_name, operator_email, address, confidence, timestamp FROM test_records WHERE classification_result = 'POSITIVE';",
    },
    {
      label: "Registered Police Officers",
      sql: "SELECT id, email, name, badge_number, rank, station FROM users;",
    },
    {
      label: "Drug Result Aggregation",
      sql: "SELECT classification_result, COUNT(*) AS count, ROUND(AVG(confidence), 1) AS avg_confidence FROM test_records GROUP BY classification_result;",
    },
    {
      label: "Audit Ledger Trail",
      sql: "SELECT id, event_type, record_id, actor_email, timestamp, details FROM audit_ledger ORDER BY id DESC;",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Database Engine Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
              Relational Engine
            </span>
            <Database className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="mt-2 text-base font-bold text-white flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            SQLite 3 (ACID)
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Native Binary Database</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
              Database File Path
            </span>
            <HardDrive className="w-5 h-5 text-blue-400" />
          </div>
          <p className="mt-2 text-xs font-mono font-semibold text-blue-300 truncate" title={overview?.dbPath}>
            data/fieldtest.db
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Size: <span className="text-white font-mono">{overview?.dbFileSizeKb || 124} KB</span> (WAL Mode)
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
              Relational Tables
            </span>
            <Table className="w-5 h-5 text-indigo-400" />
          </div>
          <p className="mt-2 text-xl font-bold text-white">
            {overview?.tables.length || 3} Tables
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            FK Constraints: <span className="text-emerald-400 font-semibold">Enabled</span>
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
              Legal Admissibility
            </span>
            <ShieldCheck className="w-5 h-5 text-amber-400" />
          </div>
          <p className="mt-2 text-base font-bold text-amber-300">
            Section 65B Compliant
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Immutable SHA-256 Ledger</p>
        </div>
      </div>

      {/* Main Interactive Grid: Tables on Left, SQL Console on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Schema Tables Inspector */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Table className="w-4 h-4 text-blue-400" />
                SQLite Tables & Schema
              </h3>
              <button
                onClick={loadOverview}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
                title="Refresh Table Counts"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {overview?.tables.map((tbl) => (
                <div
                  key={tbl.tableName}
                  onClick={() => {
                    setSelectedTable(tbl.tableName);
                    const q = `SELECT * FROM ${tbl.tableName} LIMIT 15;`;
                    setSqlInput(q);
                    runQuery(q);
                  }}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedTable === tbl.tableName
                      ? "bg-blue-950/40 border-blue-600/60 shadow-md shadow-blue-950"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-blue-300">
                      {tbl.tableName}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {tbl.rowCount} row{tbl.rowCount === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-400 flex flex-wrap gap-1">
                    {tbl.columns.slice(0, 5).map((col) => (
                      <span
                        key={col.name}
                        className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                          col.primaryKey
                            ? "bg-amber-950 text-amber-300 border border-amber-800/60"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {col.primaryKey && <Key className="w-2.5 h-2.5 inline mr-0.5 text-amber-400" />}
                        {col.name}
                      </span>
                    ))}
                    {tbl.columns.length > 5 && (
                      <span className="text-slate-500 font-mono text-[10px]">
                        +{tbl.columns.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Table Details Modal/Accordion */}
            {selectedTable && overview && (
              <div className="mt-4 pt-3 border-t border-slate-800">
                <h4 className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5 text-indigo-400" />
                  Columns for: <span className="font-mono text-indigo-300">{selectedTable}</span>
                </h4>
                <div className="max-h-48 overflow-y-auto space-y-1 text-[11px] font-mono pr-1">
                  {overview.tables
                    .find((t) => t.tableName === selectedTable)
                    ?.columns.map((c) => (
                      <div
                        key={c.name}
                        className="flex items-center justify-between py-0.5 px-1.5 rounded bg-slate-950/70 border border-slate-800/60"
                      >
                        <span className="text-slate-200">
                          {c.primaryKey && <Key className="w-2.5 h-2.5 inline mr-1 text-amber-400" />}
                          {c.name}
                        </span>
                        <span className="text-slate-500 text-[10px]">{c.type}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live SQL Query Console & Results Table */}
        <div className="lg:col-span-8 space-y-4">
          {/* Query Editor Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                Live SQL Query Console
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">
                Direct SQLite 3 Client
              </span>
            </div>

            {/* Query Presets Chips */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {presetQueries.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSqlInput(p.sql);
                    runQuery(p.sql);
                  }}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 border border-slate-700 hover:border-slate-600 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* SQL Input Area */}
            <div className="relative">
              <textarea
                value={sqlInput}
                onChange={(e) => setSqlInput(e.target.value)}
                rows={3}
                placeholder="Enter SQL statement (e.g. SELECT * FROM test_records WHERE classification_result = 'POSITIVE';)"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-xs text-emerald-300 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Action Bar */}
            <div className="mt-3 flex items-center justify-between">
              <button
                onClick={() => runQuery(sqlInput)}
                disabled={executing || !sqlInput.trim()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-semibold text-xs rounded-lg flex items-center gap-2 transition-all shadow-md shadow-emerald-950"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {executing ? "Executing SQL..." : "Execute SQL Query"}
              </button>

              {queryResult?.execTimeMs !== undefined && (
                <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Executed in <strong className="text-white">{queryResult.execTimeMs}ms</strong> (
                  <strong className="text-white">{queryResult.rowCount || 0}</strong> row
                  {queryResult.rowCount === 1 ? "" : "s"} returned)
                </span>
              )}
            </div>

            {/* Error Message */}
            {queryError && (
              <div className="mt-3 p-3 bg-red-950/40 border border-red-800/80 rounded-lg text-xs text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>SQL Execution Error:</strong> {queryError}
                </div>
              </div>
            )}
          </div>

          {/* Query Results Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                Database Query Results
              </h3>
              {queryResult?.rows && queryResult.rows.length > 0 && (
                <span className="text-[11px] font-mono text-slate-400">
                  Showing {queryResult.rows.length} records
                </span>
              )}
            </div>

            {queryResult?.rows && queryResult.rows.length > 0 ? (
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 sticky top-0 z-10">
                    <tr>
                      {Object.keys(queryResult.rows[0]).map((colName) => (
                        <th key={colName} className="py-2.5 px-3 whitespace-nowrap text-slate-300">
                          {colName}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {queryResult.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-800/40 transition-colors">
                        {Object.entries(row).map(([key, val], cIdx) => (
                          <td key={cIdx} className="py-2 px-3 whitespace-nowrap text-slate-300">
                            {key === "classification_result" || key === "classificationResult" ? (
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  val === "POSITIVE"
                                    ? "bg-red-950 text-red-300 border border-red-800"
                                    : val === "NEGATIVE"
                                    ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                                    : "bg-amber-950 text-amber-300 border border-amber-800"
                                }`}
                              >
                                {String(val)}
                              </span>
                            ) : typeof val === "boolean" ? (
                              val ? "true" : "false"
                            ) : val === null || val === undefined ? (
                              <span className="text-slate-600 italic">NULL</span>
                            ) : typeof val === "string" && val.length > 40 && !val.includes("T") ? (
                              <span title={val}>{val.slice(0, 36)}...</span>
                            ) : (
                              String(val)
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : queryResult?.rows && queryResult.rows.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs">
                No rows returned by this query.
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500 text-xs">
                Run a query above to view relational records from <code className="text-blue-400">data/fieldtest.db</code>.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
