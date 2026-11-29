"""Genera assets/planilla-pro-2026.xlsx (producto pago con entrega automática).
Uso: python3 scripts/make-planilla.py  (requiere openpyxl). Actualizar MONO cada febrero y agosto."""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import FormulaRule
from openpyxl.worksheet.datavalidation import DataValidation
import os

MONO_VIGENCIA = "agosto 2026 a enero 2027"
MONO = [
    ["A", 12009410.45, 49527.18, 49527.18], ["B", 17595182.74, 56379.08, 56379.08],
    ["C", 24670494.31, 66020.12, 64530.58], ["D", 30628651.43, 84612.93, 82564.81],
    ["E", 36028231.33, 119811.45, 108267.51], ["F", 45151659.41, 150784.21, 129930.65],
    ["G", 53995798.87, 230312.94, 158815.05], ["H", 81924660.37, 522706.68, 317895.01],
    ["I", 91699761.90, 963747.86, 474992.78], ["J", 105012519.20, 1167299.76, 580793.69],
    ["K", 126610838.75, 1614446.04, 702103.24],
]
GREEN = "0E7C44"; SOFT = "E7F5EE"; INPUT = "FFF7D6"
H = Font(bold=True, color="FFFFFF"); B = Font(bold=True); T = Font(bold=True, size=16, color=GREEN)
HF = PatternFill("solid", fgColor=GREEN); SF = PatternFill("solid", fgColor=SOFT); IF = PatternFill("solid", fgColor=INPUT)
thin = Side(style="thin", color="D1D5DB"); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
ARS = '"$" #,##0'; PCT = '0.0%'

def header(ws, row, labels, col=1):
    for i, l in enumerate(labels):
        c = ws.cell(row=row, column=col + i, value=l); c.font = H; c.fill = HF; c.alignment = Alignment(horizontal="center", wrap_text=True)

def inp(c, fmt=None):
    c.fill = IF; c.border = BOX
    if fmt: c.number_format = fmt

wb = Workbook()
ws = wb.active; ws.title = "Inicio"
ws["A1"] = "Planilla Pro Argentina 2026 · DólarAhorro AR"; ws["A1"].font = T
lines = [
    "Cómo usarla:",
    "1. Las celdas amarillas son para completar. El resto se calcula solo.",
    "2. Hoja 'Cotizaciones': cargá el dólar oficial, MEP y cripto del día (los ves en dolarahorroar.pages.dev).",
    "3. Hoja 'Monotributo': cargá lo facturado cada mes y te dice tu categoría, cuota y cuánto margen te queda.",
    "4. Hoja 'Gastos en USD': tus suscripciones en dólares y cuánto pagás según cómo las pagues.",
    "5. Hoja 'Plazo fijo vs billetera': compará rendimientos contra la inflación.",
    "6. Hoja 'Presupuesto': tu mes en una sola vista, con ahorro y porcentaje de ahorro.",
    "",
    f"Escala de monotributo vigente {MONO_VIGENCIA} (ARCA). Se actualiza cada febrero y agosto.",
    "Funciona en Excel, Google Sheets (Archivo > Importar) y LibreOffice.",
    "Es una herramienta orientativa: no constituye asesoramiento impositivo.",
]
for i, l in enumerate(lines, start=3):
    ws.cell(row=i, column=1, value=l)
ws["A3"].font = B; ws.column_dimensions["A"].width = 110

# Cotizaciones
wc = wb.create_sheet("Cotizaciones")
wc["A1"] = "Cotizaciones del día"; wc["A1"].font = T
rows = [("Dólar oficial (venta)", 1615), ("Dólar MEP (venta)", 1692), ("Dólar cripto (venta)", 1778), ("Percepción ARCA tarjeta", 0.30), ("IVA servicios digitales", 0.21), ("Inflación mensual estimada", 0.022)]
for i, (k, v) in enumerate(rows, start=3):
    wc.cell(row=i, column=1, value=k).font = B
    c = wc.cell(row=i, column=2, value=v); inp(c, PCT if v < 1 else ARS)
wc.column_dimensions["A"].width = 34; wc.column_dimensions["B"].width = 16

# Monotributo
wm = wb.create_sheet("Monotributo")
wm["A1"] = f"Control de Monotributo · escala {MONO_VIGENCIA}"; wm["A1"].font = T
wm["A3"] = "Actividad"; wm["A3"].font = B
inp(wm["B3"]); wm["B3"] = "Servicios"
dv = DataValidation(type="list", formula1='"Servicios,Venta"', allow_blank=False); wm.add_data_validation(dv); dv.add("B3")
header(wm, 5, ["Mes", "Facturado (ARS)"])
meses = ["Mes 1", "Mes 2", "Mes 3", "Mes 4", "Mes 5", "Mes 6", "Mes 7", "Mes 8", "Mes 9", "Mes 10", "Mes 11", "Mes 12"]
for i, m in enumerate(meses):
    wm.cell(row=6 + i, column=1, value=m)
    inp(wm.cell(row=6 + i, column=2, value=0), ARS)
wm["A18"] = "Total últimos 12 meses"; wm["A18"].font = B
wm["B18"] = "=SUM(B6:B17)"; wm["B18"].number_format = ARS; wm["B18"].font = B
header(wm, 5, ["Cat.", "Tope anual", "Cuota servicios", "Cuota venta"], col=5)
for i, r in enumerate(MONO):
    for j, v in enumerate(r):
        c = wm.cell(row=6 + i, column=5 + j, value=v)
        if j: c.number_format = ARS
res = [
    ("Categoría estimada", '=IF(B18>F16,"EXCLUIDO",INDEX(E6:E16,MATCH(TRUE,INDEX(F6:F16>=B18,0),0)))', None),
    ("Cuota mensual", '=IF(B20="EXCLUIDO","-",IF(B3="Venta",INDEX(H6:H16,MATCH(B20,E6:E16,0)),INDEX(G6:G16,MATCH(B20,E6:E16,0))))', ARS),
    ("Margen hasta el tope", '=IF(B20="EXCLUIDO",0,INDEX(F6:F16,MATCH(B20,E6:E16,0))-B18)', ARS),
    ("% del tope usado", '=IF(B20="EXCLUIDO",1,B18/INDEX(F6:F16,MATCH(B20,E6:E16,0)))', PCT),
    ("Alerta", '=IF(B20="EXCLUIDO","Superás el tope de K: corresponde Responsable Inscripto",IF(B23>=0.85,"Cerca del tope: podés pasar de categoría","OK"))', None),
]
for i, (k, f, fmt) in enumerate(res, start=20):
    wm.cell(row=i, column=1, value=k).font = B
    c = wm.cell(row=i, column=2, value=f); c.font = B; c.fill = SF
    if fmt: c.number_format = fmt
wm.conditional_formatting.add("B24", FormulaRule(formula=['$B$24<>"OK"'], fill=PatternFill("solid", fgColor="FEF3C7")))
for col, w in zip("ABCDEFGH", [26, 20, 2, 2, 8, 18, 18, 18]):
    wm.column_dimensions[col].width = w

# Gastos USD
wg = wb.create_sheet("Gastos en USD")
wg["A1"] = "Suscripciones y compras en dólares"; wg["A1"].font = T
header(wg, 3, ["Servicio", "Precio USD", "Con tarjeta en pesos (+IVA +30%)", "Pagando resumen con USD MEP", "Con tarjeta cripto", "Ahorro vs tarjeta en pesos"])
ejemplos = [("Netflix", 0), ("Spotify", 0), ("ChatGPT Plus", 20), ("Google One", 2), ("iCloud", 3), ("Steam", 20), ("Canva Pro", 13), ("Otro", 0)]
for i, (n, usd) in enumerate(ejemplos, start=4):
    inp(wg.cell(row=i, column=1, value=n)); inp(wg.cell(row=i, column=2, value=usd), '0.00')
    wg.cell(row=i, column=3, value=f"=B{i}*(1+Cotizaciones!$B$7)*Cotizaciones!$B$3*(1+Cotizaciones!$B$6)").number_format = ARS
    wg.cell(row=i, column=4, value=f"=B{i}*(1+Cotizaciones!$B$7)*Cotizaciones!$B$4").number_format = ARS
    wg.cell(row=i, column=5, value=f"=B{i}*(1+Cotizaciones!$B$7)*Cotizaciones!$B$5").number_format = ARS
    wg.cell(row=i, column=6, value=f"=C{i}-MIN(D{i},E{i})").number_format = ARS
n = 4 + len(ejemplos)
wg.cell(row=n, column=1, value="Total por mes").font = B
for col in "BCDEF":
    c = wg[f"{col}{n}"]; c.value = f"=SUM({col}4:{col}{n-1})"; c.font = B; c.number_format = ARS if col != "B" else '0.00'
wg.cell(row=n + 1, column=1, value="Ahorro por año").font = B
wg[f"F{n+1}"] = f"=F{n}*12"; wg[f"F{n+1}"].number_format = ARS; wg[f"F{n+1}"].font = B
for col, w in zip("ABCDEF", [22, 12, 30, 28, 20, 26]):
    wg.column_dimensions[col].width = w

# Plazo fijo
wp = wb.create_sheet("Plazo fijo vs billetera")
wp["A1"] = "¿Dónde rinde más tu plata?"; wp["A1"].font = T
datos = [("Capital (ARS)", 1000000, ARS), ("TNA plazo fijo", 0.21, PCT), ("TNA billetera / FCI", 0.22, PCT), ("Días", 30, "0")]
for i, (k, v, fmt) in enumerate(datos, start=3):
    wp.cell(row=i, column=1, value=k).font = B; inp(wp.cell(row=i, column=2, value=v), fmt)
calc = [
    ("Ganancia plazo fijo (interés simple)", "=B3*B4*B6/365", ARS),
    ("Ganancia billetera (capitalización diaria)", "=B3*((1+B5/365)^B6-1)", ARS),
    ("Pérdida por inflación en el período", "=B3*((1+Cotizaciones!B8)^(B6/30)-1)", ARS),
    ("Resultado real plazo fijo", "=B8-B10", ARS),
    ("Resultado real billetera", "=B9-B10", ARS),
    ("Dólar MEP de equilibrio (plazo fijo)", "=(B3+B8)/(B3/Cotizaciones!B4)", ARS),
]
for i, (k, f, fmt) in enumerate(calc, start=8):
    wp.cell(row=i, column=1, value=k).font = B
    c = wp.cell(row=i, column=2, value=f); c.number_format = fmt; c.fill = SF
wp.column_dimensions["A"].width = 44; wp.column_dimensions["B"].width = 18

# Presupuesto
wb_ = wb.create_sheet("Presupuesto")
wb_["A1"] = "Presupuesto mensual"; wb_["A1"].font = T
header(wb_, 3, ["Ingresos", "Monto"]); header(wb_, 3, ["Gastos", "Monto"], col=4)
ing = ["Sueldo / facturación", "Extras", "Otros"]
gas = ["Alquiler / expensas", "Supermercado", "Servicios (luz, gas, internet)", "Transporte", "Tarjetas", "Suscripciones", "Salud", "Educación", "Salidas", "Otros"]
for i, k in enumerate(ing, start=4):
    inp(wb_.cell(row=i, column=1, value=k)); inp(wb_.cell(row=i, column=2, value=0), ARS)
for i, k in enumerate(gas, start=4):
    inp(wb_.cell(row=i, column=4, value=k)); inp(wb_.cell(row=i, column=5, value=0), ARS)
summ = [("Total ingresos", "=SUM(B4:B6)", ARS), ("Total gastos", "=SUM(E4:E13)", ARS), ("Ahorro del mes", "=B16-B17", ARS), ("% de ahorro", "=IF(B16=0,0,B18/B16)", PCT), ("Ahorro en USD MEP", "=B18/Cotizaciones!B4", '0.00')]
for i, (k, f, fmt) in enumerate(summ, start=16):
    wb_.cell(row=i, column=1, value=k).font = B
    c = wb_.cell(row=i, column=2, value=f); c.number_format = fmt; c.fill = SF; c.font = B
for col, w in zip("ABCDE", [26, 16, 3, 32, 16]):
    wb_.column_dimensions[col].width = w

out = os.path.join(os.path.dirname(__file__), "..", "assets", "planilla-pro-2026.xlsx")
wb.save(out)
print("ok", os.path.getsize(out))
