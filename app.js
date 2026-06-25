const $ = (id) => document.getElementById(id);

const inputs = {
  darsenas: $("darsenas"),
  ocupacion: $("ocupacion"),
  horas: $("horas"),
  rotacion: $("rotacion"),
  t1: $("t1"),
  t2: $("t2"),
  t3: $("t3"),
};

const money = (n) =>
  n.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });

const num = (n) =>
  n.toLocaleString("es-AR", {
    maximumFractionDigits: 0,
  });

function tarifaPorAuto(horas, t1, t2, t3) {
  if (horas <= 1) return horas * t1;
  if (horas <= 2) return t1 + (horas - 1) * t2;
  return t1 + t2 + (horas - 2) * t3;
}

function calcular(extraOcupacion = null) {
  const darsenas = +inputs.darsenas.value;
  const ocupacion = extraOcupacion ?? +inputs.ocupacion.value / 100;
  const horas = +inputs.horas.value;
  const rotacion = +inputs.rotacion.value;
  const t1 = +inputs.t1.value;
  const t2 = +inputs.t2.value;
  const t3 = +inputs.t3.value;

  const autosDia = darsenas * ocupacion * rotacion;
  const ingresoAuto = tarifaPorAuto(horas, t1, t2, t3);

  const diaria = autosDia * ingresoAuto;
  const semanal = diaria * 5.5;
  const mensual = diaria * 24;
  const anual = diaria * 288;

  return {
    darsenas,
    ocupacion,
    horas,
    rotacion,
    t1,
    t2,
    t3,
    autosDia,
    ingresoAuto,
    diaria,
    semanal,
    mensual,
    anual,
  };
}

function actualizarLabels(r) {
  $("vDarsenas").textContent = num(r.darsenas);
  $("vOcupacion").textContent = Math.round(r.ocupacion * 100) + "%";
  $("vHoras").textContent = r.horas.toFixed(1) + " h";
  $("vRotacion").textContent = r.rotacion.toFixed(1);
  $("vT1").textContent = money(r.t1);
  $("vT2").textContent = money(r.t2);
  $("vT3").textContent = money(r.t3);
}

function actualizarCards(r) {
  $("diaria").textContent = money(r.diaria);
  $("semanal").textContent = money(r.semanal);
  $("mensual").textContent = money(r.mensual);
  $("anual").textContent = money(r.anual);
  $("autosDia").textContent = num(r.autosDia);
  $("porDarsena").textContent = money(r.diaria / r.darsenas);
  $("ingresoVehiculo").textContent = money(r.diaria / r.autosDia);
}

function distribucionHoras(horas) {
  const primera = Math.min(horas, 1);
  const segunda = Math.max(0, Math.min(horas - 1, 1));
  const tercera = Math.max(0, horas - 2);
  return [primera, segunda, tercera];
}

let barChart;
let lineChart;
let donutChart;

function crearGraficos() {
  barChart = new Chart($("barChart"), {
    type: "bar",
    data: {
      labels: ["Día", "Semana", "Mes", "Año"],
      datasets: [
        {
          label: "Recaudación",
          data: [0, 0, 0, 0],
          borderWidth: 1,
          borderColor: "#8f4cff",
          backgroundColor: "#7b2cff",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          type: "logarithmic",
          grid: { color: "rgba(255,255,255,.1)" },
          afterBuildTicks: (scale) => {
            scale.ticks = [
              10000000,
              30000000,
              100000000,
              300000000,
              1000000000,
              3000000000,
              6000000000,
            ].map((value) => ({ value }));
          },
          title: {
            display: true,
            text: "Valores expresados en millones de pesos (M).",
            color: "#eee",
          },
          ticks: {
            color: "#eee",
            callback: (value) =>
              "$" + (Number(value) / 1000000).toLocaleString("es-AR") + " M",
          },
        },
        x: {
          grid: { color: "rgba(255,255,255,.08)" },
          ticks: { color: "#eee" },
        },
      },
    },
  });

  donutChart = new Chart($("donutChart"), {
    type: "doughnut",
    data: {
      labels: ["Primera hora", "Segunda hora", "Tercera y siguientes"],
      datasets: [
        {
          data: [0, 0, 0],
          backgroundColor: ["#7b2cff", "#ffc432", "#3ca7f5"],
          borderColor: "rgba(255,255,255,.18)",
          borderWidth: 1,
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "58%",
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const pct = total ? (context.parsed / total) * 100 : 0;
              return `${context.label}: ${pct.toFixed(1)}%`;
            },
          },
        },
      },
    },
  });

  lineChart = new Chart($("lineChart"), {
    type: "line",
    data: {
      labels: ["20%", "30%", "40%", "50%", "60%", "70%", "80%", "90%", "100%"],
      datasets: [
        {
          label: "Recaudación anual",
          data: [],
          tension: 0.35,
          borderWidth: 3,
          borderColor: "#9b5cff",
          backgroundColor: "rgba(123,44,255,.28)",
          pointBackgroundColor: "#7b2cff",
          pointBorderColor: "#b892ff",
          pointRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: "#eee" } } },
      scales: {
        y: {
          grid: { color: "rgba(255,255,255,.1)" },
          title: {
            display: true,
            text: "Valores expresados en millones de pesos (M).",
            color: "#eee",
          },
          ticks: {
            color: "#eee",
            callback: (value) =>
              "$" + (Number(value) / 1000000).toLocaleString("es-AR") + " M",
          },
        },
        x: {
          grid: { color: "rgba(255,255,255,.08)" },
          ticks: { color: "#eee" },
        },
      },
    },
  });
}

function actualizarGraficos(r) {
  barChart.data.datasets[0].data = [r.diaria, r.semanal, r.mensual, r.anual];
  barChart.update();

  const horasCobradas = distribucionHoras(r.horas);
  donutChart.data.datasets[0].data = horasCobradas;
  donutChart.update();
  actualizarLeyendaDonut(horasCobradas);

  const escenarios = [20, 30, 40, 50, 60, 70, 80, 90, 100];
  lineChart.data.datasets[0].data = escenarios.map(
    (o) => calcular(o / 100).anual,
  );
  lineChart.update();
}

function actualizarLeyendaDonut(horasCobradas) {
  const labels = ["Primera hora", "Segunda hora", "Tercera y siguientes"];
  const colors = ["#7b2cff", "#ffc432", "#3ca7f5"];
  const total = horasCobradas.reduce((a, b) => a + b, 0);

  $("donutLegend").innerHTML = labels
    .map((label, index) => {
      const pct = total ? (horasCobradas[index] / total) * 100 : 0;
      return `
        <div class="donut-legend-item">
          <i style="background:${colors[index]}"></i>
          <div>
            <strong>${label}</strong>
            <span>${pct.toFixed(1)}%</span>
          </div>
        </div>
      `;
    })
    .join("");
}

function actualizarInformacion(r) {
  $("tarifaEfectiva").textContent = `${money(r.ingresoAuto / r.horas)} por hora`;
  $("infoT1").textContent = money(r.t1);
  $("infoT2").textContent = money(r.t2);
  $("infoT3").textContent = money(r.t3);
}

function render() {
  const r = calcular();
  actualizarLabels(r);
  actualizarCards(r);
  actualizarGraficos(r);
  actualizarInformacion(r);
}

Object.values(inputs).forEach((input) =>
  input.addEventListener("input", render),
);

$("reset").addEventListener("click", () => {
  inputs.darsenas.value = 4500;
  inputs.ocupacion.value = 70;
  inputs.horas.value = 2;
  inputs.rotacion.value = 2.5;
  inputs.t1.value = 1000;
  inputs.t2.value = 1500;
  inputs.t3.value = 1650;
  render();
});

crearGraficos();
render();
