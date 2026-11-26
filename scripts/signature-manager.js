#!/usr/bin/env node
'use strict';

const readline = require('readline');
const fs = require('fs');
const path = require('path');
const { verifyAndDecryptSignature, ENCRYPTED_SIGNATURE, getEngineFingerprint } = require('../backend/src/utils/provenance');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main() {
  console.log('\n======================================================');
  console.log('🔒 GESTOR DE FIRMA CRIPTOGRÁFICA Y PROVENIENCIA (SN2)');
  console.log('======================================================\n');
  console.log('Este módulo permite verificar la autoría original o retirar');
  console.log('la firma del proyecto respondiendo las preguntas de seguridad.\n');

  console.log('Por favor responde las 3 preguntas secretas del creador:\n');
  const q1 = await ask('1. Muñeco de la infancia: ');
  const q2 = await ask('2. Primer nombre de mascota: ');
  const q3 = await ask('3. Viaje 2008: ');

  console.log('\n🔄 Verificando y desencriptando firma con algoritmo AES-256-GCM...');
  const result = verifyAndDecryptSignature(q1, q2, q3);

  if (!result) {
    console.log('\n❌ ERROR: Respuestas incorrectas o clave criptográfica inválida.');
    console.log('No tienes autorización para ver o modificar la firma de autoría.\n');
    rl.close();
    process.exit(1);
  }

  console.log('\n✅ ¡IDENTIDAD DE AUTOR VERIFICADA CON ÉXITO!');
  console.log('------------------------------------------------------');
  console.log(`👤 Creador / Autor:  ${result.author}`);
  console.log(`📅 Fecha de firma:   ${result.createdAt}`);
  console.log(`🛡️ Estado:           ${result.status}`);
  console.log(`🔑 Fingerprint:      ${getEngineFingerprint()}`);
  console.log('------------------------------------------------------\n');

  console.log('Opciones disponibles:');
  console.log(' [1] Solo verificar y mantener firma activa.');
  console.log(' [2] Remover / Limpiar firma de los archivos del proyecto.');
  console.log(' [3] Salir.');

  const opt = await ask('\nSelecciona una opción (1/2/3): ');

  if (opt.trim() === '2') {
    const confirm = await ask('⚠️ ¿Estás seguro de que deseas retirar la firma del proyecto? (s/n): ');
    if (confirm.trim().toLowerCase() === 's') {
      console.log('\n🧹 Limpiando firmas de los archivos del proyecto...');
      
      // Clean backend/server.js
      const serverPath = path.join(__dirname, '../backend/server.js');
      if (fs.existsSync(serverPath)) {
        let content = fs.readFileSync(serverPath, 'utf8');
        content = content.replace(/\n\s*creator:\s*'sn2_f_',/g, '');
        fs.writeFileSync(serverPath, content, 'utf8');
      }

      // Clean backend/src/middleware/securityHeaders.js
      const headersPath = path.join(__dirname, '../backend/src/middleware/securityHeaders.js');
      if (fs.existsSync(headersPath)) {
        let content = fs.readFileSync(headersPath, 'utf8');
        content = content.replace(/\n\s*\/\/ Engine provenance signature\n\s*res\.setHeader\('X-Core-Engine', 'sn2_f_'\);/g, '');
        fs.writeFileSync(headersPath, content, 'utf8');
      }

      // Clean backend/src/routes/health.js
      const healthPath = path.join(__dirname, '../backend/src/routes/health.js');
      if (fs.existsSync(healthPath)) {
        let content = fs.readFileSync(healthPath, 'utf8');
        content = content.replace(/\n\s*engine:\s*'sn2_f_',/g, '');
        fs.writeFileSync(healthPath, content, 'utf8');
      }

      // Clean frontend/index.html
      const indexPath = path.join(__dirname, '../frontend/index.html');
      if (fs.existsSync(indexPath)) {
        let content = fs.readFileSync(indexPath, 'utf8');
        content = content.replace(/ data-creator="sn2_f_"/g, '');
        content = content.replace(/\n\s*<meta name="author" content="sn2_f_" \/>/g, '');
        fs.writeFileSync(indexPath, content, 'utf8');
      }

      // Clean frontend constants & helpers
      const constPath = path.join(__dirname, '../frontend/src/constants/index.js');
      if (fs.existsSync(constPath)) {
        let content = fs.readFileSync(constPath, 'utf8');
        content = content.replace(/\/\*\*[\s\S]*?\*\/[\s\S]*?export const SYSTEM_META =[\s\S]*?creator:\s*'sn2_f_'[\s\S]*?};/g, '');
        fs.writeFileSync(constPath, content, 'utf8');
      }

      console.log('✅ Firma retirada exitosamente de todos los puntos.');
    } else {
      console.log('Operación cancelada. La firma sigue activa.');
    }
  } else {
    console.log('Operación finalizada.');
  }

  rl.close();
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { main };
