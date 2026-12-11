import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { PageLayout } from "../components/PageLayout.jsx";
import { drawChannelBars, drawHeatmap, drawTimeChart } from "../charts.js";
import { Alert, formatDate } from "../utils.jsx";

export default function Result() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const channelCanvas = useRef(null);
  const timeCanvas = useRef(null);
  const heatmapCanvas = useRef(null);

  useEffect(() => {
    if (!id) {
      setError("No analysis specified.");
      return;
    }
    api.getAnalysis(id)
      .then(setAnalysis)
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    const explanation = analysis?.explainability;
    if (!explanation) return;
    const plotArea = channelCanvas.current.parentElement;
    const resizePlots = new ResizeObserver(() => {
      const width = plotArea.clientWidth;
      if (!width) return;
      drawChannelBars(channelCanvas.current, explanation.channelImportance, explanation.topChannels, width);
      drawTimeChart(timeCanvas.current, explanation.timeImportance, explanation.importantTimeRegions, width);
    });
    resizePlots.observe(plotArea);
    drawHeatmap(heatmapCanvas.current, explanation.heatmap, explanation.channels);
    return () => resizePlots.disconnect();
  }, [analysis]);

  const prediction = analysis?.prediction;
  const explanation = analysis?.explainability;
  const cls = prediction?.predictedClass;

  return (
    <PageLayout activePage="history">
      <article className="report">
        <div className="eyebrow">EEG analysis report</div>
        <h1>{analysis?.patientName || (error ? "Analysis" : "Loading…")}</h1>
        <p className="subtitle">{analysis ? formatDate(analysis.createdAt) : " "}</p>

        <Alert hidden={!error}>{error}</Alert>

        <div className={analysis ? "" : "hidden"}>
          <div className="section-label">Model prediction</div>
          <div className={`verdict ${cls || ""}`}>
            <div>
              <div className={`headline ${cls || ""}`}>{prediction?.status}</div>
              <div className="meta">
                {prediction && `Classified as ${cls} · P(preictal) = ${prediction.probability.toFixed(3)}`}
              </div>
            </div>
            <div className="conf">
              <div className="num">{prediction && `${(prediction.confidence * 100).toFixed(1)}%`}</div>
              <div className="meta">confidence</div>
            </div>
          </div>

          <section className="report-section">
            <div className="kv">
              <div><div className="k">Patient</div><div className="v">{analysis?.patientName}</div></div>
              <div><div className="k">File</div><div className="v">{analysis?.csvFileName}</div></div>
              <div><div className="k">Windows analysed</div><div className="v">{analysis?.windowsAnalysed}</div></div>
              <div><div className="k">Decision threshold</div><div className="v">{prediction?.threshold}</div></div>
            </div>
          </section>

          <div className="section-label">
            {analysis && !explanation ? "Model explanation — not available for this analysis" : "Model explanation"}
          </div>

          {explanation && <>
            <section className="report-section">
              <h2>What influenced this prediction</h2>
              <p className="summary">{explanation?.summary}</p>
              <div className="chips">
                {explanation?.topChannels.map((channel) => <span className="chip" key={channel}>{channel}</span>)}
              </div>
              <p className="muted">
                Method: <span>{explanation?.method}</span>
              </p>
            </section>

            <section className="report-section">
              <h2>Channel importance</h2>
              <p className="muted">
                How much each electrode pair contributed, relative to the strongest.
              </p>
              <div className="chart-scroll"><canvas aria-label="Channel importance" role="img" id="chart-channels" ref={channelCanvas} /></div>
            </section>

            <section className="report-section">
              <h2>Importance over time</h2>
              <p className="muted">
                Shaded bands mark the periods that most influenced the decision.
              </p>
              <div className="chart-scroll"><canvas aria-label="Importance over time" role="img" id="chart-time" ref={timeCanvas} /></div>
              <div className="regions">
                {explanation?.importantTimeRegions.map((region, index) => (
                  <div
                    key={`${region.start}-${region.end}-${index}`}
                    className="region"
                  >
                    <strong>{region.startSec}s – {region.endSec}s</strong>
                    <span className="muted">timesteps {region.start}–{region.end}</span>
                    <span className="muted">importance {region.importance}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="report-section">
              <h2>Attribution heatmap</h2>
              <p className="muted">
                Every channel across the recording window. Darker means more influential.
              </p>
              <div className="chart-scroll"><canvas aria-label="Attribution heatmap" role="img" id="chart-heatmap" ref={heatmapCanvas} /></div>
              <div className="legend"><span>Low</span><div className="scale" /><span>High</span></div>
            </section>

          </>}
          <div className="disclaimer">
            This visualization explains the AI model&apos;s prediction and does not replace
            clinical interpretation by a qualified medical professional.
          </div>
        </div>
      </article>
    </PageLayout>
  );
}
