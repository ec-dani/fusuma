// Recorrido completo de un cambio por las ocho fases, con hooks y git hooks reales.
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { TestRepo, discovery, impact, spec, plan, setOutcome, toImplementation, toLegacyFormat, toCompletion, toDone, lightSpec, CMD, KIT_ROOT } from './helpers.ts';

const failing = { exit: 1, files: [{ name: 'tests/unit/assign.test.ts', status: 'failed', cases: [{ title: 'AT-01 confirma la asignación', status: 'failed' }] }] };
const passing = { exit: 0, files: [{ name: 'tests/unit/assign.test.ts', status: 'passed', cases: [{ title: 'AT-01 confirma la asignación', status: 'passed' }] }] };

test('HT-02 HT-03 HT-04 HT-05 HT-10 HT-11 HT-19 flujo completo de T3-04 de discovery a done', () => {
  const r = TestRepo.create({ hooks: true });
  try {
    // En main no se escribe ni se confirma nada.
    assert.match(r.writeDenied('src/assign.ts') ?? '', /no es la de un cambio/);
    assert.match(r.bashDenied('git commit -m "x"') ?? '', /main/);

    let out = r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature', '--level', 'full']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    assert.equal(r.git('branch', '--show-current'), 't3-04-assign-confirm');
    const dir = 'changes/T3-04-assign-confirm';
    assert.ok(r.exists(`${dir}/state.md`));
    assert.ok(r.exists(`${dir}/01-discovery.md`));

    // Discovery: solo 01; producción, fases posteriores y ficheros del CLI, denegados.
    assert.equal(r.writeDenied(`${dir}/01-discovery.md`), null);
    assert.match(r.writeDenied(`${dir}/03-spec.md`) ?? '', /a partir de la fase specification/);
    assert.match(r.writeDenied('src/assign.ts') ?? '', /solo se escribe en implementation/);
    assert.match(r.writeDenied(`${dir}/state.md`) ?? '', /solo lo escribe el CLI/);
    assert.match(r.bashDenied(`echo "phase: implementation" > ${dir}/state.md`) ?? '', /HR-23/);

    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 1);
    assert.match(out.stdout, /HC-02/);

    r.write(`${dir}/01-discovery.md`, discovery('T3-04'));
    assert.equal(r.commitWithHooks('docs(tickets): discovery [T3-04]').status, 0);
    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 0, out.stdout);
    assert.ok(r.exists(`${dir}/02-impact.md`));

    r.write(`${dir}/02-impact.md`, impact('SEC-01'));
    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 0, out.stdout);
    assert.match(r.read(`${dir}/state.md`), /security_review: required/);

    r.write(`${dir}/03-spec.md`, spec());
    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 0, out.stdout);

    r.write(`${dir}/04-plan.md`, plan([{ id: 'P1', files: ['src/assign.ts', 'tests/unit/assign.test.ts'], tests: ['AT-01'], command: CMD }]));
    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 1, 'la solicitud exige spec y plan confirmados');
    assert.match(out.stdout, /confirmados en git/);
    assert.equal(r.commitWithHooks('docs(tickets): especificación y plan [T3-04]').status, 0);
    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 0, out.stdout);
    let state = r.read(`${dir}/state.md`);
    assert.match(state, /phase: awaiting-approval/);
    assert.match(state, /\| P1 \| Tarea P1 \| pending \|/);

    // HT-03: advance nunca sale de awaiting-approval.
    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /HR-04/);
    assert.match(r.writeDenied(`${dir}/03-spec.md`) ?? '', /revisión de Dani/);

    // HT-04: el canal prompt solo acepta el formato exacto, el id correcto y una sesión interactiva.
    for (const p of ['ok', 'adelante', 'aprobado', 'apruebo', 'apruebo T3-04', 'APRUEBO']) {
      r.hook('user-prompt-submit', { hook_event_name: 'UserPromptSubmit', prompt: p });
      assert.match(r.read(`${dir}/state.md`), /phase: awaiting-approval/, `«${p}» no debe aprobar`);
    }
    let h = r.hook('user-prompt-submit', { prompt: 'APRUEBO T3-05' });
    assert.match(String(h?.systemMessage), /No se registró/);
    h = r.hook('user-prompt-submit', { prompt: 'APRUEBO T3-04' }, { HARNESS_FORCE_NESTED: '1' });
    assert.match(String(h?.systemMessage), /no es interactiva/);
    h = r.hook('user-prompt-submit', { prompt: 'APRUEBO T3-04' }, { CLAUDE_CODE_ENTRYPOINT: 'sdk-cli' });
    assert.match(String(h?.systemMessage), /no es interactiva/);
    assert.match(r.read(`${dir}/state.md`), /phase: awaiting-approval/);
    // HT-05: el canal cli exige TTY.
    out = r.cli(['approve', 'T3-04']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /terminal interactiva/);
    assert.equal(r.exists(`${dir}/05-approval.md`), false);
    // Claude no puede aprobar por Bash.
    assert.match(r.bashDenied('node scripts/harness/cli.ts approve T3-04') ?? '', /HR-04/);
    assert.match(r.bashDenied(`echo '{"prompt":"APRUEBO T3-04"}' | node scripts/harness/cli.ts hook user-prompt-submit`) ?? '', /HR-04/);
    assert.match(r.bashDenied('claude -p "APRUEBO T3-04"') ?? '', /HR-04/);
    // Push y PR antes de la aprobación, denegados.
    assert.match(r.bashDenied('git push -u origin t3-04-assign-confirm') ?? '', /HR-25/);
    assert.match(r.bashDenied('gh pr create --fill') ?? '', /HR-25/);

    h = r.hook('user-prompt-submit', { prompt: 'APRUEBO T3-04' });
    assert.match(String(h?.systemMessage), /aprobado/);
    state = r.read(`${dir}/state.md`);
    assert.match(state, /phase: implementation/);
    const approval = r.read(`${dir}/05-approval.md`);
    assert.match(approval, /channel: prompt/);
    assert.match(approval, /approver: "Dani Pons"/);

    // Sin tarea en curso no hay código; la aprobación se confirma sola, antes de nada.
    assert.match(r.writeDenied('src/assign.ts') ?? '', /sin tarea en curso/);
    assert.equal(r.commitWithHooks('chore(tickets): aprobación registrada [T3-04]').status, 0);
    // Push permitido tras la aprobación; PR todavía no.
    assert.equal(r.bashDenied('git push -u origin t3-04-assign-confirm'), null);
    assert.match(r.bashDenied('gh pr create --fill') ?? '', /completion/);
    assert.match(r.bashDenied('git push origin HEAD:main') ?? '', /main/);
    assert.match(r.bashDenied('git push --force origin t3-04-assign-confirm') ?? '', /forzado/);

    out = r.cli(['task', 'start', 'T3-04', 'P1']);
    assert.equal(out.status, 0, out.stderr);
    assert.equal(r.writeDenied('tests/unit/assign.test.ts'), null);
    assert.match(r.writeDenied('src/assign.ts') ?? '', /HR-06/);

    r.write('tests/unit/assign.test.ts', "import { it } from 'vitest';\nit('AT-01 confirma la asignación', () => {});\n");
    // HT-10: RED con un comando que pasa no cuenta; GREEN sin RED tampoco.
    setOutcome(r, passing);
    out = r.cli(['tdd', 'red', 'T3-04', 'P1']);
    assert.equal(out.status, 1);
    assert.match(out.stdout, /el comando pasa/);
    out = r.cli(['tdd', 'green', 'T3-04', 'P1']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /necesita un RED previo/);
    setOutcome(r, { exit: 1, files: [] });
    out = r.cli(['tdd', 'red', 'T3-04', 'P1']);
    assert.equal(out.status, 1);
    assert.match(out.stdout, /no encuentra pruebas/);
    setOutcome(r, { exit: 1, files: [], noReport: true });
    out = r.cli(['tdd', 'red', 'T3-04', 'P1']);
    assert.equal(out.status, 1);
    assert.match(out.stdout, /no generó informe/);
    setOutcome(r, failing);
    out = r.cli(['tdd', 'red', 'T3-04', 'P1']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    assert.equal(r.writeDenied('src/assign.ts'), null);
    r.write('src/assign.ts', 'export const assign = (): boolean => true;\n');
    out = r.cli(['tdd', 'green', 'T3-04', 'P1']);
    assert.equal(out.status, 1, 'sigue fallando');
    setOutcome(r, passing);
    out = r.cli(['tdd', 'green', 'T3-04', 'P1']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    out = r.cli(['tdd', 'refactor', 'T3-04', 'P1']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    out = r.cli(['task', 'done', 'T3-04', 'P1']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    const log = r.read(`${dir}/06-tdd-log.md`);
    assert.deepEqual([...log.matchAll(/\| (RED|GREEN|REFACTOR|CHECK) \|/g)].map((m) => m[1]), ['RED', 'GREEN', 'REFACTOR', 'CHECK']);

    let c = r.commitWithHooks('feat(tickets): confirmar asignación [T3-04]');
    assert.equal(c.status, 0, c.stdout + c.stderr);
    c = r.commitWithHooks('feat(tickets): título sin id');
    assert.notEqual(c.status, 0, 'commit-msg exige el id');
    // Un fichero auxiliar fuera de los «Ficheros» del plan (HC-17 lo exigirá justificado).
    r.write('src/helper.ts', 'export const helper = 1;\n');
    c = r.commitWithHooks('refactor(tickets): auxiliar [T3-04]');
    assert.equal(c.status, 0, c.stdout + c.stderr);

    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 0, out.stdout);
    assert.ok(r.exists(`${dir}/07-verification.md`));
    assert.match(r.writeDenied('src/assign.ts') ?? '', /back T3-04/);

    // HT-11: verify registra commit y árbol; el bloque generado no se edita a mano.
    out = r.cli(['verify', 'T3-04']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    let ver = r.read(`${dir}/07-verification.md`);
    assert.match(ver, /Árbol limpio: sí/);
    assert.match(ver, /\| harness \| .* \| ok \|/);
    assert.match(r.denyReason('Edit', { file_path: r.path(`${dir}/07-verification.md`), old_string: '| harness |', new_string: '| harness2 |' }) ?? '', /bloque/);
    assert.match(r.denyReason('Write', { file_path: r.path(`${dir}/07-verification.md`), content: ver.replace('| ok |', '| falla |') }) ?? '', /bloque/);
    assert.equal(r.denyReason('Edit', { file_path: r.path(`${dir}/07-verification.md`), old_string: '## 3. Definition of Done', new_string: '## 3. Definition of Done\n' }), null);

    ver = ver
      .replace(/## 2\. Criterios de aceptación[\s\S]*?(?=## 3\.)/, '## 2. Criterios de aceptación\n\n| CA | Prueba | Resultado | Evidencia |\n| --- | --- | --- | --- |\n| CA-1 | AT-01 | verde | gate unit, commit verificado |\n\n')
      .replace(/## 3\. Definition of Done[\s\S]*?(?=## 4\.)/, '## 3. Definition of Done\n\n§2 cumplido con evidencia en los gates; §3.3 cumplido.\n\n')
      .replace(/## 4\. Revisión de código[\s\S]*?(?=## 5\.)/, '## 4. Revisión de código\n\nVeredicto: cambios necesarios\n\n- [x] Nombre de función corregido.\n\nVeredicto: aprobado\n\n')
      .replace(/## 5\. Revisión de seguridad[\s\S]*?(?=## 6\.)/, '## 5. Revisión de seguridad\n\n**Veredicto:** aprobado. Sin hallazgos.\n\n')
      .replace(/## 6\. Ficheros fuera del alcance del plan[\s\S]*$/, '## 6. Ficheros fuera del alcance del plan\n\nNinguno.\n');
    r.write(`${dir}/07-verification.md`, ver);
    assert.equal(r.commitWithHooks('docs(tickets): verificación [T3-04]').status, 0);
    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 1);
    assert.match(out.stdout, /HC-17 src\/helper\.ts/);
    r.write(`${dir}/07-verification.md`, ver.replace(/## 6\. Ficheros fuera del alcance del plan[\s\S]*$/, '## 6. Ficheros fuera del alcance del plan\n\n- `src/helper.ts`: constante compartida extraída al refactorizar P1.\n'));
    assert.equal(r.commitWithHooks('docs(tickets): verificación [T3-04]').status, 0);
    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 0, out.stdout);

    // Completion: PR permitido; fusionar, nunca.
    assert.equal(r.bashDenied('gh pr create --fill'), null);
    assert.match(r.bashDenied('gh pr merge 12 --squash') ?? '', /Dani/);
    assert.match(r.bashDenied('gh api -X PUT repos/o/r/pulls/12/merge') ?? '', /Dani/);

    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 1);
    assert.match(out.stdout, /HC-02|HC-11/);
    r.write(
      `${dir}/08-completion.md`,
      ['# Cierre', '', ...['Resumen', 'Documentación actualizada', 'Trazabilidad', 'Estado del proyecto', 'Desviaciones', 'Trabajo nuevo propuesto'].map((s, i) => `## ${i + 1}. ${s}\n\nContenido de ${s.toLowerCase()} del cambio.\n`), '## 7. Pull request', '', 'https://github.com/o/r/pull/12', ''].join('\n'),
    );
    r.write('docs/TASK_BREAKDOWN.md', r.read('docs/TASK_BREAKDOWN.md').replace('Alcance: asignar.', 'Alcance: asignar.\n\n**Estado:** hecha el 19/12/2026.'));
    assert.equal(r.cli(['index']).status, 0);
    assert.equal(r.commitWithHooks('docs(tickets): cierre [T3-04]').status, 0);
    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 0, out.stdout);
    assert.equal(r.commitWithHooks('chore(tickets): cambio terminado [T3-04]').status, 0);
    assert.match(r.read('changes/INDEX.md'), /T3-04.*done.*pull\/12/);

    // CI: todas las HC más HC-20, con el título del PR.
    const ci = r.cli(['check', '--ci', '--ready', '--base', 'main'], { HARNESS_BRANCH: 't3-04-assign-confirm', PR_TITLE: 'feat(tickets): confirmar asignación [T3-04]' });
    assert.equal(ci.status, 0, ci.stdout + ci.stderr);
    const badTitle = r.cli(['check', '--ci', '--base', 'main'], { HARNESS_BRANCH: 't3-04-assign-confirm', PR_TITLE: 'Confirmar asignación' });
    assert.equal(badTitle.status, 1);
    assert.match(badTitle.stdout, /HC-12 Título del PR/);
  } finally {
    r.cleanup();
  }
});

test('HT-06 editar la especificación aprobada invalida la aprobación y vuelve a bloquear producción; un documento de docs/ no', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r, { docs: ['docs/DATA_MODEL.md'] });
    const dir = 'changes/T3-04-assign-confirm';
    assert.equal(r.cli(['task', 'start', 'T3-04', 'P1']).status, 0);
    assert.equal(r.writeDenied('tests/unit/assign.test.ts'), null);
    r.write(`${dir}/03-spec.md`, r.read(`${dir}/03-spec.md`).replace('entonces queda confirmado', 'entonces queda confirmado y notificado'));
    assert.match(r.writeDenied('tests/unit/assign.test.ts') ?? '', /criterios de aceptación han cambiado/);
    const chk = r.cli(['check']);
    assert.equal(chk.status, 1);
    assert.match(chk.stdout, /HC-06/);
    r.git('checkout', '--', `${dir}/03-spec.md`);
    assert.equal(r.writeDenied('tests/unit/assign.test.ts'), null);
    // CHG-004: un documento de docs/ listado en §7 ya no invalida la aprobación (HR-05).
    r.write('docs/DATA_MODEL.md', `${r.read('docs/DATA_MODEL.md')}\nOtro cambio.\n`);
    assert.equal(r.writeDenied('tests/unit/assign.test.ts'), null);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-26 una aprobación con el formato de la v1.4 no mira docs/ y sigue ligada a especificación y plan', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r, { docs: ['docs/DATA_MODEL.md'] });
    const dir = 'changes/T3-04-assign-confirm';
    assert.equal(r.cli(['task', 'start', 'T3-04', 'P1']).status, 0);
    toLegacyFormat(r, dir);
    // Formato antiguo: sin `level` y con plan_sha256 y docs_sha256 no vacíos.
    assert.doesNotMatch(r.read(`${dir}/state.md`), /^level:/m);
    assert.match(r.read(`${dir}/05-approval.md`), /^plan_sha256: [0-9a-f]{64}$/m);
    // Un rebase o un cambio que toca el documento no la invalida.
    r.write('docs/DATA_MODEL.md', `${r.read('docs/DATA_MODEL.md')}\nLíneas de otro cambio.\n`);
    assert.equal(r.writeDenied('tests/unit/assign.test.ts'), null);
    // Si el documento de la §7 desaparece, la validez no falla por ello.
    r.remove('docs/DATA_MODEL.md');
    assert.equal(r.writeDenied('tests/unit/assign.test.ts'), null);
    assert.doesNotMatch(r.cli(['check']).stdout, /HC-06/);
    // Un cambio del plan completo sí la invalida, como hasta ahora.
    r.write(`${dir}/04-plan.md`, `${r.read(`${dir}/04-plan.md`)}\nAjuste.\n`);
    assert.match(r.writeDenied('tests/unit/assign.test.ts') ?? '', /04-plan\.md ha cambiado/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-26 una solicitud antigua pendiente se aprueba y se rechaza con el formato antiguo', () => {
  const r = TestRepo.create();
  try {
    const dir = 'changes/T3-04-assign-confirm';
    const run = (args: string[]): void => {
      const o = r.cli(args);
      assert.equal(o.status, 0, `${args.join(' ')}: ${o.stdout}${o.stderr}`);
    };
    run(['new', 'T3-04', 'assign-confirm', '--type', 'feature', '--level', 'full']);
    r.write(`${dir}/01-discovery.md`, discovery('T3-04'));
    run(['advance', 'T3-04']);
    r.write(`${dir}/02-impact.md`, impact());
    run(['advance', 'T3-04']);
    r.write(`${dir}/03-spec.md`, spec());
    run(['advance', 'T3-04']);
    r.write(`${dir}/04-plan.md`, plan([{ id: 'P1', files: ['src/assign.ts', 'tests/unit/assign.test.ts'], tests: ['AT-01'], command: CMD }]));
    r.commitAll('docs(tickets): especificación y plan [T3-04]');
    run(['advance', 'T3-04']);
    toLegacyFormat(r, dir);
    assert.match(r.read(`${dir}/state.md`), /^request_plan_sha256: [0-9a-f]{64}$/m);
    const rej = r.hook('user-prompt-submit', { prompt: 'RECHAZO T3-04: plan: falta una tarea' });
    assert.match(String(rej?.systemMessage), /rechaz/i);
    assert.match(r.read(`${dir}/05-approval.md`), /^decision: rejected$/m);
    assert.match(r.read(`${dir}/state.md`), /phase: planning/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-26 aprobar una solicitud antigua pendiente escribe la aprobación con el formato antiguo', () => {
  const r = TestRepo.create();
  try {
    const dir = 'changes/T3-04-assign-confirm';
    const run = (args: string[]): void => {
      const o = r.cli(args);
      assert.equal(o.status, 0, `${args.join(' ')}: ${o.stdout}${o.stderr}`);
    };
    run(['new', 'T3-04', 'assign-confirm', '--type', 'feature', '--level', 'full']);
    r.write(`${dir}/01-discovery.md`, discovery('T3-04'));
    run(['advance', 'T3-04']);
    r.write(`${dir}/02-impact.md`, impact());
    run(['advance', 'T3-04']);
    r.write(`${dir}/03-spec.md`, spec());
    run(['advance', 'T3-04']);
    r.write(`${dir}/04-plan.md`, plan([{ id: 'P1', files: ['src/assign.ts', 'tests/unit/assign.test.ts'], tests: ['AT-01'], command: CMD }]));
    r.commitAll('docs(tickets): especificación y plan [T3-04]');
    run(['advance', 'T3-04']);
    toLegacyFormat(r, dir);
    const h = r.hook('user-prompt-submit', { prompt: 'APRUEBO T3-04' });
    assert.match(String(h?.systemMessage), /aprobado/);
    assert.match(r.read(`${dir}/05-approval.md`), /^plan_sha256: [0-9a-f]{64}$/m);
    assert.match(r.read(`${dir}/05-approval.md`), /^docs_sha256: [0-9a-f]{64}$/m);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-23 solicitud y aprobación nuevas: el hash cubre solo los criterios de aceptación', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r, { docs: ['docs/DATA_MODEL.md'] });
    const dir = 'changes/T3-04-assign-confirm';
    assert.match(r.read(`${dir}/state.md`), /^request_plan_sha256: ""$/m);
    assert.match(r.read(`${dir}/state.md`), /^request_docs_sha256: ""$/m);
    assert.match(r.read(`${dir}/05-approval.md`), /^plan_sha256: ""$/m);
    assert.match(r.read(`${dir}/05-approval.md`), /^spec_sha256: [0-9a-f]{64}$/m);
    assert.equal(r.cli(['task', 'start', 'T3-04', 'P1']).status, 0);
    const ok = (): string | null => r.writeDenied('tests/unit/assign.test.ts');
    assert.equal(ok(), null);
    // No invalidan: el plan, otra sección de la especificación, un documento de docs/ ni un merge de main.
    r.write(`${dir}/04-plan.md`, `${r.read(`${dir}/04-plan.md`)}\nAjuste del plan.\n`);
    assert.equal(ok(), null);
    r.write(`${dir}/03-spec.md`, r.read(`${dir}/03-spec.md`).replace('Ninguna nueva; se sigue AD-01.', 'Ninguna nueva; se sigue AD-01 y AD-02.'));
    assert.equal(ok(), null);
    r.write('docs/DATA_MODEL.md', `${r.read('docs/DATA_MODEL.md')}\nLíneas de otro cambio.\n`);
    assert.equal(ok(), null);
    assert.doesNotMatch(r.cli(['check']).stdout, /HC-06/);
    // Con CRLF el hash es el mismo.
    r.write(`${dir}/03-spec.md`, r.read(`${dir}/03-spec.md`).replace(/\n/g, '\r\n'));
    assert.equal(ok(), null);
    r.write(`${dir}/03-spec.md`, r.read(`${dir}/03-spec.md`).replace(/\r\n/g, '\n'));
    // Cambiar, añadir o quitar un criterio sí invalida.
    const original = r.read(`${dir}/03-spec.md`);
    r.write(`${dir}/03-spec.md`, original.replace('| U |\n\n## 4.', '| U |\n| CA-2 | Dado otro, cuando sea, entonces será | AT-01 | U |\n\n## 4.'));
    assert.match(ok() ?? '', /criterios de aceptación han cambiado/);
    r.write(`${dir}/03-spec.md`, original.replace('| AT-01 | U |', '| AT-01 | DB |'));
    assert.match(ok() ?? '', /criterios de aceptación han cambiado/);
    // Sin la sección, la aprobación no es válida (falla en cerrado).
    r.write(`${dir}/03-spec.md`, original.replace('## 3. Criterios de aceptación', '## 3. Otra cosa'));
    assert.match(ok() ?? '', /Criterios de aceptación/);
    r.write(`${dir}/03-spec.md`, original);
    assert.equal(ok(), null);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-23 tras cambiar los criterios, reopen, advance y una nueva aprobación devuelven la validez', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    const dir = 'changes/T3-04-assign-confirm';
    assert.equal(r.cli(['task', 'start', 'T3-04', 'P1']).status, 0);
    r.write(`${dir}/03-spec.md`, r.read(`${dir}/03-spec.md`).replace('entonces queda confirmado', 'entonces queda confirmado y notificado'));
    assert.match(r.writeDenied('tests/unit/assign.test.ts') ?? '', /criterios de aceptación han cambiado/);
    assert.equal(r.cli(['reopen', 'T3-04', '--to', 'specification', '--reason', 'cambian los criterios']).status, 0);
    r.commitAll('docs(tickets): criterios nuevos [T3-04]');
    let out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 0, out.stdout);
    out = r.cli(['advance', 'T3-04']);
    assert.equal(out.status, 0, out.stdout);
    assert.match(r.read(`${dir}/state.md`), /phase: awaiting-approval/);
    const h = r.hook('user-prompt-submit', { prompt: 'APRUEBO T3-04' });
    assert.match(String(h?.systemMessage), /aprobado/);
    assert.match(r.read(`${dir}/state.md`), /phase: implementation/);
    assert.doesNotMatch(r.cli(['check']).stdout, /HC-06/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-22 new fija el nivel: ligero por defecto, completo con harness y --level; harness no puede ser ligero', () => {
  const r = TestRepo.create();
  try {
    const bad = r.cli(['new', 'CHG', 'cambio-harness', '--type', 'harness', '--level', 'light', '--title', 'Cambio']);
    assert.notEqual(bad.status, 0);
    assert.match(`${bad.stdout}${bad.stderr}`, /harness.*completo|nivel completo/i);
    assert.notEqual(r.cli(['new', 'CHG', 'x', '--type', 'docs', '--level', 'medio', '--title', 'Cambio']).status, 0);
    const o = r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature']);
    assert.equal(o.status, 0, o.stdout + o.stderr);
    const dir = 'changes/T3-04-assign-confirm';
    const st = r.read(`${dir}/state.md`);
    assert.match(st, /^level: light$/m);
    assert.match(st, /^phase: specification$/m);
    assert.equal(r.exists(`${dir}/01-discovery.md`), false);
    assert.equal(r.exists(`${dir}/04-plan.md`), false);
    assert.match(r.read(`${dir}/03-spec.md`), /## 3\. Tareas/);
    assert.match(st, /\| — \| specification \|/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-22 un cambio ligero llega a implementación con una sola especificación y una sola aprobación', () => {
  const r = TestRepo.create();
  try {
    const dir = 'changes/T3-04-assign-confirm';
    const run = (args: string[]): string => {
      const o = r.cli(args);
      assert.equal(o.status, 0, `${args.join(' ')}: ${o.stdout}${o.stderr}`);
      return o.stdout;
    };
    run(['new', 'T3-04', 'assign-confirm', '--type', 'feature']);
    // La plantilla sin rellenar no pasa.
    const no = r.cli(['advance', 'T3-04']);
    assert.notEqual(no.status, 0);
    assert.match(no.stdout, /HC-02/);
    r.write(`${dir}/03-spec.md`, lightSpec());
    // Hay que confirmar la especificación en git antes de pedir la aprobación.
    const dirty = r.cli(['advance', 'T3-04']);
    assert.notEqual(dirty.status, 0);
    assert.match(dirty.stdout, /confirmad/);
    r.commitAll('docs(tickets): especificación ligera [T3-04]');
    run(['advance', 'T3-04']);
    const st = r.read(`${dir}/state.md`);
    assert.match(st, /phase: awaiting-approval/);
    assert.match(st, /^request_spec_sha256: [0-9a-f]{64}$/m);
    assert.match(st, /\| P1 \|/);
    assert.equal(r.exists(`${dir}/04-plan.md`), false);
    // RECHAZO en ligero vuelve siempre a specification, aunque empiece por «plan:».
    const rej = r.hook('user-prompt-submit', { prompt: 'RECHAZO T3-04: plan: falta una tarea' });
    assert.match(String(rej?.systemMessage), /rechaz/i);
    assert.match(r.read(`${dir}/state.md`), /phase: specification/);
    r.commitAll('chore(tickets): rechazo registrado [T3-04]');
    run(['advance', 'T3-04']);
    const h = r.hook('user-prompt-submit', { prompt: 'APRUEBO T3-04' });
    assert.match(String(h?.systemMessage), /aprobado/);
    r.commitAll('chore(tickets): aprobación registrada [T3-04]');
    run(['task', 'start', 'T3-04', 'P1']);
    assert.equal(r.writeDenied('tests/unit/assign.test.ts'), null);
    // reopen ligero solo admite specification.
    const bad = r.cli(['reopen', 'T3-04', '--to', 'planning', '--reason', 'x']);
    assert.notEqual(bad.status, 0);
    assert.match(`${bad.stdout}${bad.stderr}`, /specification/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-22 HC-21: un cambio ligero con ruta sensible o SEC crítico no pide aprobación y propone promote', () => {
  const r = TestRepo.create();
  try {
    const dir = 'changes/T3-04-assign-confirm';
    assert.equal(r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature']).status, 0);
    r.write(`${dir}/03-spec.md`, lightSpec({ tasks: [{ id: 'P1', files: ['supabase/migrations/0001_x.sql', 'tests/unit/assign.test.ts'], tests: ['AT-01'], command: 'node --test' }] }));
    r.commitAll('docs(tickets): especificación ligera [T3-04]');
    let o = r.cli(['advance', 'T3-04']);
    assert.notEqual(o.status, 0);
    assert.match(o.stdout, /HC-21/);
    assert.match(o.stdout, /promote/);
    assert.match(r.read(`${dir}/state.md`), /phase: specification/);
    // SEC crítico citado en la especificación.
    r.write(`${dir}/03-spec.md`, lightSpec().replace('Confirmar asignaciones.', 'Confirmar asignaciones (SEC-01).'));
    r.commitAll('docs(tickets): cita SEC crítico [T3-04]');
    o = r.cli(['advance', 'T3-04']);
    assert.notEqual(o.status, 0);
    assert.match(o.stdout, /HC-21.*SEC-01|SEC-01.*HC-21/s);
    // Sin ruta sensible ni SEC crítico, pasa.
    r.write(`${dir}/03-spec.md`, lightSpec());
    r.commitAll('docs(tickets): especificación sin zona sensible [T3-04]');
    o = r.cli(['advance', 'T3-04']);
    assert.equal(o.status, 0, o.stdout);
    assert.match(r.cli(['check']).stdout, /^(?!.*HC-0[2-5] 0[1-24]).*$/s);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-22 promote pasa un ligero a completo mientras no se haya pedido la aprobación', () => {
  const r = TestRepo.create();
  try {
    const dir = 'changes/T3-04-assign-confirm';
    assert.equal(r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature']).status, 0);
    r.write(`${dir}/03-spec.md`, lightSpec());
    r.commitAll('docs(tickets): especificación ligera [T3-04]');
    const o = r.cli(['promote', 'T3-04']);
    assert.equal(o.status, 0, o.stdout + o.stderr);
    const st = r.read(`${dir}/state.md`);
    assert.match(st, /^level: full$/m);
    assert.match(st, /^phase: discovery$/m);
    assert.match(st, /\| specification \| discovery \|/);
    for (const f of ['01-discovery.md', '02-impact.md', '04-plan.md']) assert.equal(r.exists(`${dir}/${f}`), true, f);
    assert.equal(r.exists(`${dir}/03-spec-light.md`), true);
    assert.match(r.read(`${dir}/03-spec.md`), /## 7\. Documentos/, 'vuelve la plantilla completa');
    assert.match(r.read(`${dir}/03-spec-light.md`), /## 3\. Tareas/);
    // Un cambio completo no se promueve.
    const again = r.cli(['promote', 'T3-04']);
    assert.notEqual(again.status, 0);
    assert.match(`${again.stdout}${again.stderr}`, /ligero/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-22 promote falla si ya se pidió la aprobación o hay tareas iniciadas', () => {
  const r = TestRepo.create();
  try {
    const dir = 'changes/T3-04-assign-confirm';
    assert.equal(r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature']).status, 0);
    r.write(`${dir}/03-spec.md`, lightSpec());
    r.commitAll('docs(tickets): especificación ligera [T3-04]');
    assert.equal(r.cli(['advance', 'T3-04']).status, 0);
    r.hook('user-prompt-submit', { prompt: 'RECHAZO T3-04: criterios incompletos' });
    assert.match(r.read(`${dir}/state.md`), /phase: specification/);
    const o = r.cli(['promote', 'T3-04']);
    assert.notEqual(o.status, 0);
    assert.match(`${o.stdout}${o.stderr}`, /aprobación|awaiting-approval|nuevo/i);
    assert.match(r.read(`${dir}/state.md`), /^level: light$/m);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-24 task start sincroniza state.md con el plan: añade, quita pendientes y deduce security_review solo hacia arriba', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    const dir = 'changes/T3-04-assign-confirm';
    const base = { files: ['src/assign.ts', 'tests/unit/assign.test.ts'], tests: ['AT-01'], command: CMD };
    // El plan vigente tiene una tarea más que el estado: HC-19 lo acepta en implementation.
    r.write(`${dir}/04-plan.md`, plan([{ id: 'P1', ...base }, { id: 'P2', ...base, deps: ['P1'] }, { id: 'P3', files: ['supabase/migrations/1.sql', 'tests/db/x.test.ts'], tests: ['AT-01'], command: CMD, deps: ['P1'] }]));
    assert.doesNotMatch(r.cli(['check']).stdout, /HC-19.*(no coinciden|plan)/);
    let o = r.cli(['task', 'start', 'T3-04', 'P1']);
    assert.equal(o.status, 0, o.stdout + o.stderr);
    let st = r.read(`${dir}/state.md`);
    assert.match(st, /\| P2 \| Tarea P2 \| pending \|/);
    assert.match(st, /\| P3 \| Tarea P3 \| pending \|/);
    assert.match(st, /^security_review: required$/m, 'una tarea nueva con ruta sensible lo exige');
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-24 task start quita del estado las pendientes que ya no están en el plan y no deja quitar las iniciadas', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    const dir = 'changes/T3-04-assign-confirm';
    const base = { files: ['src/assign.ts', 'tests/unit/assign.test.ts'], tests: ['AT-01'], command: CMD };
    r.write(`${dir}/04-plan.md`, plan([{ id: 'P2', ...base }]));
    let o = r.cli(['task', 'start', 'T3-04', 'P2']);
    assert.equal(o.status, 0, o.stdout + o.stderr);
    const st = r.read(`${dir}/state.md`);
    assert.doesNotMatch(st, /\| P1 \|/);
    assert.match(st, /\| P2 \| Tarea P2 \| in-progress \|/);
    r.write(`${dir}/04-plan.md`, plan([{ id: 'P3', ...base }]));
    o = r.cli(['task', 'start', 'T3-04', 'P3']);
    assert.notEqual(o.status, 0);
    assert.match(`${o.stdout}${o.stderr}`, /P2/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-24 HC-19: en implementación el estado cabe en el plan; a verification solo se pasa con todo el plan hecho', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    const dir = 'changes/T3-04-assign-confirm';
    const base = { files: ['src/assign.ts', 'tests/unit/assign.test.ts'], tests: ['AT-01'], command: CMD };
    // Una tarea del estado que no está en el plan es un error.
    r.write(`${dir}/04-plan.md`, plan([{ id: 'P9', ...base }]));
    assert.match(r.cli(['check']).stdout, /HC-19/);
    r.write(`${dir}/04-plan.md`, plan([{ id: 'P1', ...base }, { id: 'P2', ...base, deps: ['P1'] }]));
    assert.doesNotMatch(r.cli(['check']).stdout, /HC-19/);
    // advance a verification exige todas las tareas del plan en done, también las que aún no están en el estado.
    const o = r.cli(['advance', 'T3-04']);
    assert.notEqual(o.status, 0);
    assert.match(o.stdout, /HC-19/);
    assert.match(o.stdout, /P1/);
    assert.match(o.stdout, /P2/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-27 back desde completion vuelve a verification y conserva la aprobación y 08-completion.md', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    toCompletion(r);
    const dir = 'changes/T3-04-assign-confirm';
    assert.match(r.read(`${dir}/state.md`), /phase: completion/);
    const approval = r.read(`${dir}/05-approval.md`);
    const completion = r.read(`${dir}/08-completion.md`);
    const request = r.read(`${dir}/state.md`).match(/^request_spec_sha256: .*$/m)?.[0];

    const out = r.cli(['back', 'T3-04']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    const state = r.read(`${dir}/state.md`);
    assert.match(state, /phase: verification/);
    assert.match(state, /\| completion \| verification \|/);
    assert.equal(r.read(`${dir}/05-approval.md`), approval);
    assert.equal(r.read(`${dir}/08-completion.md`), completion);
    assert.equal(state.match(/^request_spec_sha256: .*$/m)?.[0], request);
    assert.doesNotMatch(r.cli(['check', '--change', 'T3-04']).stdout, /HC-06|HC-01/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-27 back falla con HC-01 fuera de verification y completion y no cambia nada', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    const dir = 'changes/T3-04-assign-confirm';
    const before = r.read(`${dir}/state.md`);
    const out = r.cli(['back', 'T3-04']);
    assert.equal(out.status, 1);
    assert.match(out.stdout + out.stderr, /HC-01/);
    assert.equal(r.read(`${dir}/state.md`), before);
    // Desde verification sigue llevando a implementation.
    toCompletion(r);
    assert.equal(r.cli(['back', 'T3-04']).status, 0);
    assert.equal(r.cli(['back', 'T3-04']).status, 0);
    assert.match(r.read(`${dir}/state.md`), /phase: implementation/);
  } finally {
    r.cleanup();
  }
});

/** Simula que `main` avanza con un cambio ajeno a `changes/` mientras el cambio está en completion. */
function mainAdvances(r: TestRepo): void {
  r.git('switch', 'main');
  r.write('src/other.ts', 'export const other = 1;\n');
  r.commitAll('feat(other): cambio ajeno [T1-01]');
  r.git('switch', 't3-04-assign-confirm');
}

/** Tras `back`, `verify` y `advance`, el cambio vuelve a completion sin reabrir ni nueva aprobación. */
function reverify(r: TestRepo, dir: string): void {
  const approval = r.read(`${dir}/05-approval.md`);
  let o = r.cli(['back', 'T3-04']);
  assert.equal(o.status, 0, o.stdout + o.stderr);
  o = r.cli(['verify', 'T3-04']);
  assert.equal(o.status, 0, o.stdout + o.stderr);
  r.commitAll('docs(tickets): reverificación [T3-04]');
  o = r.cli(['advance', 'T3-04']);
  assert.equal(o.status, 0, o.stdout + o.stderr);
  assert.match(r.read(`${dir}/state.md`), /phase: completion/);
  assert.equal(r.read(`${dir}/05-approval.md`), approval);
  assert.match(r.read(`${dir}/07-verification.md`), new RegExp(`Commit verificado: \`${r.git('rev-parse', '--short=7', 'HEAD~1').slice(0, 7)}`));
  const check = r.cli(['check', '--change', 'T3-04']);
  assert.doesNotMatch(check.stdout, /HC-09|HC-01/);
}

test('TP-19 HT-27 tras un rebase sobre main, HC-09 propone back y verify y la reverificación devuelve el cambio a completion', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    toCompletion(r);
    const dir = 'changes/T3-04-assign-confirm';
    assert.doesNotMatch(r.cli(['check', '--change', 'T3-04']).stdout, /HC-09/);
    mainAdvances(r);
    r.git('rebase', 'main');
    const check = r.cli(['check', '--change', 'T3-04']);
    assert.equal(check.status, 1);
    assert.match(check.stdout, /HC-09/);
    assert.match(check.stdout, /back T3-04/);
    assert.match(check.stdout, /verify T3-04/);
    reverify(r, dir);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-27 tras integrar main con merge, HC-09 propone back y verify y la reverificación devuelve el cambio a completion', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    toCompletion(r);
    const dir = 'changes/T3-04-assign-confirm';
    mainAdvances(r);
    r.git('merge', '--no-edit', 'main');
    const check = r.cli(['check', '--change', 'T3-04']);
    assert.match(check.stdout, /HC-09/);
    assert.match(check.stdout, /back T3-04/);
    reverify(r, dir);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-27 con un commit verificado inexistente (clon fresco), todas las ayudas de HC-09 en completion proponen back y verify; en verification, verify', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    toCompletion(r);
    const dir = 'changes/T3-04-assign-confirm';
    const ver = r.read(`${dir}/07-verification.md`);
    r.write(`${dir}/07-verification.md`, ver.replace(/Commit verificado: `[0-9a-f]+`/, `Commit verificado: \`${'deadbeef'.repeat(5)}\``).replace(/Árbol limpio: sí/, 'Árbol limpio: no'));
    r.commitAll('docs(tickets): bloque de otro clon [T3-04]');
    const check = r.cli(['check', '--change', 'T3-04']);
    assert.match(check.stdout, /no existe/);
    assert.match(check.stdout, /árbol sucio/);
    // Todas las ayudas de HC-09 apuntan al camino que existe en completion.
    assert.match(check.stdout, /back T3-04/);
    assert.doesNotMatch(check.stdout.replace(/.*back T3-04.*/g, ''), /Vuelve a ejecutar `verify`|Confirma en git y vuelve a ejecutar/);
    // En verification, la ayuda sigue siendo verify.
    assert.equal(r.cli(['back', 'T3-04']).status, 0);
    const adv = r.cli(['advance', 'T3-04']);
    assert.equal(adv.status, 1);
    assert.match(adv.stdout, /HC-09/);
    assert.match(adv.stdout, /verify T3-04/);
    assert.doesNotMatch(adv.stdout, /back T3-04/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-28 back desde done con el PR sin fusionar vuelve a verification y conserva la aprobación, 07 y 08', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    toCompletion(r);
    toDone(r);
    const dir = 'changes/T3-04-assign-confirm';
    assert.match(r.read(`${dir}/state.md`), /phase: done/);
    const approval = r.read(`${dir}/05-approval.md`);
    const verification = r.read(`${dir}/07-verification.md`);
    const completion = r.read(`${dir}/08-completion.md`);
    const request = r.read(`${dir}/state.md`).match(/^request_spec_sha256: .*$/m)?.[0];

    const out = r.cli(['back', 'T3-04']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    assert.match(out.stdout, /done → verification/);
    assert.match(out.stdout, /verify T3-04/);
    assert.match(out.stdout, /git fetch/);
    const state = r.read(`${dir}/state.md`);
    assert.match(state, /phase: verification/);
    assert.match(state, /\| done \| verification \| .* \| Vuelta a verificación desde done/);
    assert.equal(r.read(`${dir}/05-approval.md`), approval);
    assert.equal(r.read(`${dir}/07-verification.md`), verification);
    assert.equal(r.read(`${dir}/08-completion.md`), completion);
    assert.equal(state.match(/^request_spec_sha256: .*$/m)?.[0], request);
    assert.doesNotMatch(r.cli(['check', '--change', 'T3-04']).stdout, /HC-06|HC-01/);
    assert.match(r.cli(['help']).stdout, /done → verification/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-28 back desde un done ya fusionado en la rama base, o sin rama base, falla con HC-01 y no cambia nada', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    toCompletion(r);
    toDone(r);
    const dir = 'changes/T3-04-assign-confirm';
    const before = r.read(`${dir}/state.md`);
    // Sin rama base (ni origin/main ni main): falla en cerrado.
    r.git('branch', '-m', 'main', 'trunk');
    let out = r.cli(['back', 'T3-04']);
    assert.equal(out.status, 1);
    assert.match(out.stdout + out.stderr, /HC-01/);
    assert.match(out.stdout + out.stderr, /git fetch/);
    assert.equal(r.read(`${dir}/state.md`), before);
    r.git('branch', '-m', 'trunk', 'main');
    // Fusión squash en main: el state.md en la base está en done.
    r.git('switch', 'main');
    r.git('merge', '--squash', 't3-04-assign-confirm');
    r.git('commit', '-q', '-m', 'feat(tickets): confirmar asignación [T3-04] (#12)');
    r.git('switch', 't3-04-assign-confirm');
    // El checkout puede reescribir los finales de línea: se compara con el fichero tras volver a la rama.
    const merged = r.read(`${dir}/state.md`);
    out = r.cli(['back', 'T3-04']);
    assert.equal(out.status, 1);
    assert.match(out.stdout + out.stderr, /HC-01/);
    assert.match(out.stdout + out.stderr, /fusionado/);
    assert.match(out.stdout + out.stderr, /git fetch/);
    assert.equal(r.read(`${dir}/state.md`), merged);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-28 en done tras integrar main con merge, HC-09 propone back y verify y la reverificación devuelve el cambio a done', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    toCompletion(r);
    toDone(r);
    const dir = 'changes/T3-04-assign-confirm';
    mainAdvances(r);
    r.git('merge', '--no-edit', 'main');
    // Tras el checkout de main los finales de línea pueden cambiar: la aprobación se lee después.
    const approval = r.read(`${dir}/05-approval.md`);
    const check = r.cli(['check', '--change', 'T3-04']);
    assert.match(check.stdout, /HC-09/);
    assert.match(check.stdout, /back T3-04/);
    assert.match(check.stdout, /verify T3-04/);
    let o = r.cli(['back', 'T3-04']);
    assert.equal(o.status, 0, o.stdout + o.stderr);
    o = r.cli(['verify', 'T3-04']);
    assert.equal(o.status, 0, o.stdout + o.stderr);
    r.commitAll('docs(tickets): reverificación [T3-04]');
    o = r.cli(['advance', 'T3-04']);
    assert.equal(o.status, 0, o.stdout + o.stderr);
    o = r.cli(['advance', 'T3-04']);
    assert.equal(o.status, 0, o.stdout + o.stderr);
    // El bloque registra el merge integrado: dos commits antes de HEAD (reverificación y cierre).
    r.commitAll('chore(tickets): cambio terminado tras reverificar [T3-04]');
    assert.match(r.read(`${dir}/state.md`), /phase: done/);
    assert.equal(r.read(`${dir}/05-approval.md`), approval);
    assert.match(r.read(`${dir}/07-verification.md`), new RegExp(`Commit verificado: \`${r.git('rev-parse', '--short=7', 'HEAD~2').slice(0, 7)}`));
    assert.doesNotMatch(r.read(`${dir}/state.md`), /Reapertura/);
    const ready = r.cli(['check', '--change', 'T3-04', '--ready']);
    assert.doesNotMatch(ready.stdout, /HC-09|HC-01|HC-11|HC-20/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-28 en done con un commit verificado inexistente, las ayudas de HC-09 proponen back y verify', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    toCompletion(r);
    toDone(r);
    const dir = 'changes/T3-04-assign-confirm';
    const ver = r.read(`${dir}/07-verification.md`);
    r.write(`${dir}/07-verification.md`, ver.replace(/Commit verificado: `[0-9a-f]+`/, `Commit verificado: \`${'deadbeef'.repeat(5)}\``).replace(/Árbol limpio: sí/, 'Árbol limpio: no'));
    r.commitAll('docs(tickets): bloque de otro clon [T3-04]');
    const check = r.cli(['check', '--change', 'T3-04']);
    assert.match(check.stdout, /no existe/);
    assert.match(check.stdout, /árbol sucio/);
    assert.match(check.stdout, /back T3-04/);
    assert.doesNotMatch(check.stdout.replace(/.*back T3-04.*/g, ''), /Vuelve a ejecutar `verify`|Confirma en git y vuelve a ejecutar|Ejecuta `node scripts\/harness\/cli\.ts verify/);
  } finally {
    r.cleanup();
  }
});

// HT-33 · gate `harness-tests` de `verify` (HARNESS_SPEC §6.2 y §6.3).
const SYNTHETIC_TESTS = ['units', 'suite', 'ci-quality', 'ci-db', 'repo', 'flow'];

/** Sustituye en el repositorio de ejemplo las pruebas reales del harness por unas sintéticas y rápidas. */
function syntheticHarnessTests(r: TestRepo, failing: string[] = []): void {
  for (const name of ['units', 'suite', 'ci-quality', 'ci-db', 'repo', 'flow', 'helpers']) r.remove(`scripts/harness/test/${name}.test.ts`);
  r.remove('scripts/harness/test/helpers.ts');
  for (const name of SYNTHETIC_TESTS) {
    const body = failing.includes(name) ? "throw new Error('rojo a propósito');\n" : '';
    r.write(`scripts/harness/test/${name}.test.ts`, `import { test } from 'node:test';\ntest('${name} sintética', () => {});\n${body}`);
  }
  r.commitAll('chore(repo): pruebas sintéticas del harness [T1-01]');
}

function toVerificationAgain(r: TestRepo): void {
  const o = r.cli(['back', 'T3-04']);
  assert.equal(o.status, 0, o.stdout + o.stderr);
}

test('TP-19 HT-33 verify registra harness-tests con las pruebas afectadas y lista las omitidas', () => {
  const r = TestRepo.create();
  try {
    syntheticHarnessTests(r);
    toImplementation(r);
    toCompletion(r);
    toVerificationAgain(r);
    // Sin cambios del harness en la rama, el gate no aplica.
    let out = r.cli(['verify', 'T3-04']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    assert.match(r.read('changes/T3-04-assign-confirm/07-verification.md'), /\| harness-tests \| .* \| no aplica \|/);
    // Un cambio en lib/zones.ts selecciona las ligeras y omite las pesadas.
    r.write('scripts/harness/lib/zones.ts', `${r.read('scripts/harness/lib/zones.ts')}\n// cambio de ejemplo\n`);
    r.commitAll('refactor(tickets): cambio de ejemplo en el harness [T3-04]');
    out = r.cli(['verify', 'T3-04']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    const block = r.read('changes/T3-04-assign-confirm/07-verification.md');
    assert.match(block, /\| harness-tests \| `node --test [^`]*units\.test\.ts[^`]*` \| ok \|/);
    assert.doesNotMatch(block, /harness-tests \| `[^`]*flow\.test\.ts/);
    assert.match(out.stdout, /omitidas en local.*flow\.test\.ts/);
    assert.match(out.stdout, /las ejecuta la CI/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-33 --full-harness ejecuta todas las pruebas, un fichero que falla deja el gate en falla y HC-09 exige el gate si la rama toca el harness', () => {
  const r = TestRepo.create();
  try {
    syntheticHarnessTests(r, ['flow']);
    toImplementation(r);
    toCompletion(r);
    const verPath = 'changes/T3-04-assign-confirm/07-verification.md';
    // Sin cambios del harness, un bloque sin la fila `harness-tests` (anterior a este gate) sigue siendo válido.
    r.write(verPath, r.read(verPath).split('\n').filter((l) => !l.startsWith('| harness-tests |')).join('\n'));
    r.commitAll('docs(tickets): bloque anterior al gate [T3-04]');
    assert.doesNotMatch(r.cli(['check', '--change', 'T3-04']).stdout, /Falta el gate harness-tests/);
    // Si la rama toca el harness, el bloque sin la fila falla HC-09.
    r.write('scripts/harness/lib/zones.ts', `${r.read('scripts/harness/lib/zones.ts')}\n// cambio de ejemplo\n`);
    r.commitAll('refactor(tickets): cambio de ejemplo en el harness [T3-04]');
    assert.match(r.cli(['check', '--change', 'T3-04']).stdout, /HC-09 .*Falta el gate harness-tests/);
    // --full-harness ejecuta todos los ficheros y el que falla deja el gate en rojo.
    toVerificationAgain(r);
    const out = r.cli(['verify', 'T3-04', '--full-harness']);
    assert.equal(out.status, 1, out.stdout + out.stderr + r.read(verPath));
    assert.match(out.stdout, /harness-tests: falla/);
    assert.match(r.read(verPath), /\| harness-tests \| `node --test [^`]*flow\.test\.ts[^`]*repo\.test\.ts[^`]*` \| falla \|/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-33 harness.yml conserva la suite completa en la CI y git push y gh pr create siguen en la regla ask', () => {
  const root = KIT_ROOT.replace(/\\/g, '/');
  const workflow = readFileSync(`${root}/.github/workflows/harness.yml`, 'utf8');
  assert.ok(workflow.includes('node --test "scripts/harness/test/*.test.ts"'), 'harness-consistency ejecuta la suite completa');
  const settings = JSON.parse(readFileSync(`${root}/.claude/settings.json`, 'utf8')) as { permissions: { ask: string[] } };
  for (const rule of ['Bash(git push)', 'Bash(git push *)', 'Bash(gh pr create*)']) assert.ok(settings.permissions.ask.includes(rule), `${rule} sigue en ask`);
});

// HT-37 · gate `db` de `verify` (HARNESS_SPEC §6.2, pruebas de base de datos).
/** Repositorio de ejemplo con un `test:db` que anota sus argumentos y falla si recibe `bad.test.ts`. */
function dbExample(r: TestRepo): void {
  r.write('package.json', `${JSON.stringify({ name: 'ejemplo', scripts: { 'test:db': 'node db-runner.mjs' } }, null, 2)}\n`);
  r.write(
    'db-runner.mjs',
    "import { readdirSync, writeFileSync } from 'node:fs';\nconst given = process.argv.slice(2);\nconst args = given.length ? given : readdirSync('tests/db').map((n) => `tests/db/${n}`);\nwriteFileSync('db-args.txt', given.join(' '));\nprocess.exit(args.some((a) => a.endsWith('bad.test.ts')) ? 1 : 0);\n",
  );
  r.write('.gitignore', `${r.exists('.gitignore') ? r.read('.gitignore') : ''}db-args.txt\n`);
  r.write('tests/db/a.test.ts', "import { h } from './helpers';\n");
  r.write('tests/db/b.test.ts', '\n');
  r.write('tests/db/helpers.ts', '\n');
  r.commitAll('chore(repo): pruebas de base de datos de ejemplo [T3-04]');
  syntheticHarnessTests(r); // un cambio en scripts/harness no debe lanzar las pruebas reales del harness dentro del ejemplo
}

const VER = 'changes/T3-04-assign-confirm/07-verification.md';

test('TP-19 HT-37 verify ejecuta solo las pruebas DB relacionadas y lista las omitidas', () => {
  const r = TestRepo.create();
  try {
    dbExample(r);
    toImplementation(r);
    toCompletion(r);
    toVerificationAgain(r);
    // Un auxiliar cambiado selecciona solo las pruebas que lo importan.
    r.write('tests/db/helpers.ts', 'export const h = 1;\n');
    r.commitAll('test(tickets): cambio de ejemplo en un auxiliar DB [T3-04]');
    const out = r.cli(['verify', 'T3-04']);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    assert.match(r.read(VER), /\| db \| `npm run test:db -- tests\/db\/a\.test\.ts` \| ok \|/);
    assert.equal(r.read('db-args.txt'), 'tests/db/a.test.ts');
    assert.match(out.stdout, /omitidas en local.*tests\/db\/b\.test\.ts/);
    assert.match(out.stdout, /las ejecuta el job `db` de la CI/);
    // HC-09: con el gate aplicable y en verde el cambio avanza a completion; un bloque sin la fila db falla.
    r.write(VER, r.read(VER).replace(/## 6\. Ficheros fuera del alcance del plan[\s\S]*$/, '## 6. Ficheros fuera del alcance del plan\n\n`tests/db/helpers.ts`: auxiliar de ejemplo.\n'));
    r.commitAll('docs(tickets): bloque de gates [T3-04]');
    const adv = r.cli(['advance', 'T3-04']);
    assert.equal(adv.status, 0, adv.stdout + adv.stderr);
    r.write(VER, r.read(VER).split('\n').filter((l) => !l.startsWith('| db |')).join('\n'));
    r.commitAll('docs(tickets): bloque sin la fila db [T3-04]');
    assert.match(r.cli(['check', '--change', 'T3-04']).stdout, /HC-09 .*Falta el gate db/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-37 un cambio solo en scripts/harness o en scripts/eval-classifier.ts deja db en no aplica', () => {
  const cases: Array<[string, (r: TestRepo) => void]> = [
    ['scripts/harness/lib/zones.ts', (r) => r.write('scripts/harness/lib/zones.ts', `${r.read('scripts/harness/lib/zones.ts')}\n// cambio de ejemplo\n`)],
    ['scripts/eval-classifier.ts', (r) => r.write('scripts/eval-classifier.ts', '// cambio de ejemplo\n')],
  ];
  for (const [nombre, cambia] of cases) {
    const r = TestRepo.create();
    try {
      dbExample(r);
      toImplementation(r);
      toCompletion(r);
      toVerificationAgain(r);
      cambia(r);
      r.commitAll('test(tickets): cambio de ejemplo [T3-04]');
      const out = r.cli(['verify', 'T3-04']);
      assert.equal(out.status, 0, nombre + out.stdout + out.stderr);
      assert.match(r.read(VER), /\| db \| `[^`]*` \| no aplica \|/, nombre);
    } finally {
      r.cleanup();
    }
  }
});

test('TP-19 HT-37 --full-db ejecuta la suite completa, un fichero que falla deja db en falla y HC-09 exige la fila si aplica', () => {
  const r = TestRepo.create();
  try {
    dbExample(r);
    r.write('tests/db/bad.test.ts', '\n');
    r.commitAll('test(tickets): prueba DB que falla de ejemplo [T3-04]');
    toImplementation(r);
    toCompletion(r);
    toVerificationAgain(r);
    r.write('scripts/eval-classifier.ts', '// cambio de ejemplo\n');
    r.commitAll('feat(eval): cambio de ejemplo con disparador de db [T3-04]');
    const out = r.cli(['verify', 'T3-04', '--full-db']);
    assert.equal(out.status, 1, out.stdout + out.stderr);
    assert.match(out.stdout, /db: falla/);
    assert.match(r.read(VER), /\| db \| `npm run test:db` \| falla \|/);
    assert.equal(r.read('db-args.txt'), '');
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-37 .claude/settings.json sigue pidiendo permiso para git push y gh pr create y db.yml conserva la suite completa', () => {
  const root = KIT_ROOT.replace(/\\/g, '/');
  const settings = JSON.parse(readFileSync(`${root}/.claude/settings.json`, 'utf8')) as { permissions: { ask: string[] } };
  for (const rule of ['Bash(git push)', 'Bash(git push *)', 'Bash(gh pr create*)']) assert.ok(settings.permissions.ask.includes(rule), `${rule} sigue en ask`);
  const workflow = readFileSync(`${root}/.github/workflows/db.yml`, 'utf8');
  assert.ok(workflow.includes('supabase db reset'), 'db.yml reinicia la base de datos');
  assert.match(workflow, /npm run test:db\s*$/m, 'db.yml ejecuta test:db sin ficheros');
});
