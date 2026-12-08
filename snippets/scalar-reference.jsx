const source = 'https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.87.1/dist/browser/standalone.js';
const integrity = 'sha384-YfnkC9iq1snsT68j3AW/rvMG5aX/CARjtg3Tou/l5rhf1PlV3S0vObPxeocU4ksK';

export function ScalarReference() {
  const container = useRef(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let reference;
    const script = document.createElement('script');
    const onError = () => setUnavailable(true);
    function mount() {
      if (!container.current || !window.Scalar) {
        onError();
        return;
      }
      reference = window.Scalar.createApiReference(container.current, {
        sources: [{ url: 'https://raw.githubusercontent.com/spitzli/cloud-docs/main/openapi/core.json', agent: { disabled: true } }],
        layout: 'classic',
        showSidebar: false,
        withDefaultFonts: false,
        hideClientButton: true,
        hideTestRequestButton: true,
        showDeveloperTools: 'never',
        urlRouting: false,
        persistAuth: false,
        persistSelectedClient: false,
        telemetry: false,
        theme: 'none',
        customCss: '.light-mode { --scalar-color-accent: #0f766e; } .dark-mode { --scalar-color-accent: #5eead4; }',
      });
    }
    if (window.Scalar) {
      mount();
    } else {
      script.src = source;
      script.integrity = integrity;
      script.crossOrigin = 'anonymous';
      script.addEventListener('load', mount);
      script.addEventListener('error', onError);
      document.head.append(script);
    }
    return () => {
      script.removeEventListener('load', mount);
      script.removeEventListener('error', onError);
      script.remove();
      reference?.destroy();
    };
  }, []);

  return <section aria-label="Core REST operations">
    <div ref={container} />
    {unavailable && <p>Scalar is unavailable. <a href="https://raw.githubusercontent.com/spitzli/cloud-docs/main/openapi/core.json">Download the OpenAPI document</a>.</p>}
  </section>;
}
