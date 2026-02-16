import { getUncachableStripeClient } from '../server/stripeClient';

async function seedProducts() {
  const stripe = await getUncachableStripeClient();

  const existingProducts = await stripe.products.search({ query: "active:'true'" });
  if (existingProducts.data.length > 0) {
    console.log('Products already exist, skipping seed:');
    for (const p of existingProducts.data) {
      console.log(`  - ${p.name} (${p.id})`);
    }
    return;
  }

  console.log('Creating ManiControl subscription plans...');

  const gratuito = await stripe.products.create({
    name: 'Gratuito',
    description: 'Plano basico para comecar. Ideal para profissionais autonomos.',
    metadata: {
      tier: 'free',
      order: '1',
      features: JSON.stringify([
        'Ate 30 clientes',
        'Ate 50 agendamentos/mes',
        '1 profissional',
        'Link de agendamento online',
      ]),
    },
  });

  await stripe.prices.create({
    product: gratuito.id,
    unit_amount: 0,
    currency: 'brl',
    recurring: { interval: 'month' },
  });

  console.log(`Created: ${gratuito.name} (${gratuito.id})`);

  const profissional = await stripe.products.create({
    name: 'Profissional',
    description: 'Para saloes em crescimento. Recursos completos de gestao.',
    metadata: {
      tier: 'pro',
      order: '2',
      popular: 'true',
      features: JSON.stringify([
        'Clientes ilimitados',
        'Agendamentos ilimitados',
        'Ate 5 profissionais',
        'Relatorios financeiros',
        'Controle de despesas',
        'Integracao WhatsApp',
        'Link de agendamento online',
      ]),
    },
  });

  const proMonthly = await stripe.prices.create({
    product: profissional.id,
    unit_amount: 4990,
    currency: 'brl',
    recurring: { interval: 'month' },
  });

  const proYearly = await stripe.prices.create({
    product: profissional.id,
    unit_amount: 47900,
    currency: 'brl',
    recurring: { interval: 'year' },
  });

  console.log(`Created: ${profissional.name} (${profissional.id}) - R$49,90/mes ou R$479,00/ano`);

  const premium = await stripe.products.create({
    name: 'Premium',
    description: 'Para studios e redes. Todos os recursos sem limites.',
    metadata: {
      tier: 'premium',
      order: '3',
      features: JSON.stringify([
        'Tudo do Profissional',
        'Profissionais ilimitados',
        'Relatorios avancados',
        'Exportacao de dados',
        'Suporte prioritario',
        'Multi-unidades (em breve)',
      ]),
    },
  });

  const premMonthly = await stripe.prices.create({
    product: premium.id,
    unit_amount: 9990,
    currency: 'brl',
    recurring: { interval: 'month' },
  });

  const premYearly = await stripe.prices.create({
    product: premium.id,
    unit_amount: 95900,
    currency: 'brl',
    recurring: { interval: 'year' },
  });

  console.log(`Created: ${premium.name} (${premium.id}) - R$99,90/mes ou R$959,00/ano`);

  console.log('\nAll products created successfully!');
  console.log('30-day free trial will be applied at checkout.');
}

seedProducts()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error seeding products:', err);
    process.exit(1);
  });
