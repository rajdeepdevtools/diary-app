import dotenv from 'dotenv';
import { LicenseService } from '../services/license.service';

dotenv.config();

function parseArgs() {
  const args = process.argv.slice(2);
  const params: any = {
    name: 'Anupriya Sabar Dairy',
    mobile: '+917301232069',
    plan: 'Yearly',
    days: 365
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--name' && args[i + 1]) {
      params.name = args[++i];
    } else if (args[i] === '--mobile' && args[i + 1]) {
      params.mobile = args[++i];
    } else if (args[i] === '--plan' && args[i + 1]) {
      params.plan = args[++i];
    } else if (args[i] === '--days' && args[i + 1]) {
      params.days = parseInt(args[++i], 10);
    }
  }

  return params;
}

const params = parseArgs();

console.log('====================================================');
console.log('🔑 ANUPRIYA DAIRY ERP - LICENSE KEY GENERATOR');
console.log('====================================================');
console.log(`👤 Client Name:   ${params.name}`);
console.log(`📱 Mobile Number: ${params.mobile}`);
console.log(`📦 Plan Type:     ${params.plan}`);
console.log(`⏳ Validity:      ${params.days} Days`);
console.log('----------------------------------------------------');

const result = LicenseService.generateKey({
  clientName: params.name,
  clientMobile: params.mobile,
  planType: params.plan as any,
  daysValid: params.days
});

console.log('✨ GENERATED LICENSE KEY:');
console.log(`\n\x1b[32m\x1b[1m${result.key}\x1b[0m\n`);
console.log(`📅 Valid Until:   ${result.expiryDate.toLocaleDateString('en-GB')} (${result.expiryDate.toISOString()})`);
console.log('====================================================');
console.log('Copy the license key above and provide it to the client for software activation.');
console.log('====================================================');
