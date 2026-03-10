export function renderGatewayFallbackPage() {
  return `
    <main class="gateway-fallback">
      <section class="gateway-fallback__panel">
        <div class="gateway-fallback__badge">OPENCLAW</div>
        <h1 class="gateway-fallback__title" data-role="title">正在准备 OpenClaw</h1>
        <p class="gateway-fallback__detail" data-role="detail">正在检测本机 OpenClaw 和 Gateway 状态...</p>
        <div class="gateway-fallback__meta">
          <span class="gateway-fallback__meta-label">版本</span>
          <strong data-role="version">检测中</strong>
        </div>
        <div class="gateway-fallback__command">
          <span class="gateway-fallback__meta-label">建议命令</span>
          <code data-role="command">openclaw gateway</code>
        </div>
        <div class="gateway-fallback__actions">
          <button class="gateway-fallback__button gateway-fallback__button--primary" type="button" data-action="primary">安装 OpenClaw</button>
          <button class="gateway-fallback__button gateway-fallback__button--ghost" type="button" data-action="retry">重新检测</button>
        </div>
        <div class="gateway-fallback__logs">
          <div class="gateway-fallback__logs-title">安装日志</div>
          <pre class="gateway-fallback__logs-body" data-role="logs">等待操作...</pre>
        </div>
      </section>
    </main>
  `;
}
