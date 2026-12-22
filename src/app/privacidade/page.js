import { site } from '@/site.config';
import { Contato, Empresa, H2, LegalPage } from '@/components/Legal';

export const metadata = { title: 'Política de privacidade', description: `Como a ${site.name} trata dados pessoais no site e no painel.` };

// Rascunho para lançar. Peça a um advogado para revisar antes de atender clientes da saúde e do direito.
export default function Page() {
  return (
    <LegalPage title="Política de privacidade">
      <p>Esta política explica como a {site.name} trata dados pessoais no site e no painel, de acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018, a LGPD).</p>

      <H2>Quem somos e qual é o nosso papel</H2>
      <p>A {site.name} é uma agência de social media que também oferece um painel online para gestoras de redes sociais. Responsável: <Empresa />. Contato para assuntos de dados pessoais (encarregada): <Contato />.</p>
      <ul className="list-disc pl-6 space-y-2">
        <li><strong>Dados da sua conta</strong> (nome, e-mail e senha): a {site.name} é a <em>controladora</em>, ou seja, decide como esses dados são usados.</li>
        <li><strong>Dados que você coloca no painel</strong> sobre os seus clientes e contatos de prospecção: você é a controladora, e a {site.name} é a <em>operadora</em>. Tratamos esses dados só para oferecer o painel, seguindo as suas instruções e os <a href="/termos" className="underline">Termos de uso</a>.</li>
      </ul>

      <H2>Quais dados tratamos</H2>
      <ul className="list-disc pl-6 space-y-2">
        <li><strong>Conta:</strong> nome, e-mail e senha. A senha é guardada de forma cifrada pelo nosso provedor de login; ninguém da {site.name} consegue vê-la.</li>
        <li><strong>Clientes:</strong> nome, perfil no Instagram, métricas de desempenho, posts, leads, anotações e o posicionamento que você responder no gerador.</li>
        <li><strong>Gestão do cliente:</strong> status e saúde da relação, dados comerciais (plano, valor mensal, dia de vencimento, forma de pagamento, escopo, início e fim do contrato, fidelidade e aviso prévio), contatos do cliente (responsável, quem aprova, WhatsApp e e-mail), demandas, histórico de conversas e decisões, e o calendário de conteúdos. Esses dados <strong>nunca aparecem no link do cliente</strong>.</li>
        <li><strong>Prospecção:</strong> nome, perfil no Instagram, cidade, WhatsApp, e-mail, números públicos dos Reels e as suas anotações sobre o contato.</li>
        <li><strong>Aprovação de conteúdo:</strong> os cards de conteúdo e os comentários, aprovações e pedidos de ajuste que o seu cliente faz pelo link dele.</li>
        <li><strong>Uso do gerador:</strong> contamos quantas gerações cada conta faz por dia, para aplicar a cota mensal do plano. Também guardamos o plano contratado e até quando ele vale.</li>
        <li><strong>Demonstração:</strong> o que você digita na demonstração fica só no seu navegador e não é enviado para nós.</li>
      </ul>

      <H2>Para que usamos e com qual base legal</H2>
      <ul className="list-disc pl-6 space-y-2">
        <li>Criar e manter a sua conta e o painel funcionando: execução do contrato (art. 7º, V, da LGPD).</li>
        <li>Segurança, prevenção de abuso e limite de uso do gerador: legítimo interesse (art. 7º, IX) e cumprimento de obrigação legal quando houver.</li>
        <li>Responder pedidos e falar com você sobre a sua conta: execução do contrato.</li>
      </ul>
      <p>Não vendemos dados pessoais e não usamos os dados dos seus clientes e contatos para nada além de oferecer o painel.</p>

      <H2>Com quem compartilhamos</H2>
      <p>Usamos fornecedores que tratam dados em nosso nome, de acordo com os termos de serviço e a política de privacidade de cada um:</p>
      <ul className="list-disc pl-6 space-y-2">
        <li><strong>Supabase</strong>: banco de dados e login.</li>
        <li><strong>Vercel</strong>: hospedagem do site e do painel.</li>
        <li><strong>Anthropic</strong> (Claude): inteligência artificial do gerador de roteiros. Só recebe o que você manda gerar: as respostas de posicionamento, o tema, o funil, o formato e os títulos dos últimos conteúdos do cliente.</li>
      </ul>
      <p>Esses fornecedores podem guardar dados em servidores fora do Brasil, como nos Estados Unidos. Isso é uma transferência internacional de dados (arts. 33 a 36 da LGPD).</p>
      <p><strong>Não coloque no gerador dados de pacientes, de processos judiciais ou outros dados sensíveis.</strong> Ele não precisa disso para criar o conteúdo.</p>

      <H2>Prospecção</H2>
      <p>Na prospecção você usa dados que a pessoa tornou públicos no Instagram para oferecer o seu trabalho, com base no seu legítimo interesse (art. 7º, IX, e § 4º, da LGPD). As mensagens prontas dizem de onde veio o contato e como pedir para não receber mais. Se a pessoa pedir, mude o status para “Pediu para não receber”: o painel apaga o WhatsApp, o e-mail e as mensagens salvas e guarda só o perfil, para que ela não seja chamada de novo. Apague os contatos que não responderem depois de alguns meses.</p>

      <H2>Link do cliente</H2>
      <p>O link do cliente (/r/…) dá acesso, sem senha, ao relatório e aos conteúdos para aprovar daquele cliente. Qualquer pessoa com o link consegue abri-lo, então envie só para o seu cliente. O link vale 90 dias. Você pode desativar o link ou gerar um novo a qualquer momento no painel, e o link antigo para de abrir.</p>

      <H2>Por quanto tempo guardamos</H2>
      <p>Enquanto a sua conta estiver ativa. Você pode apagar clientes, cards e contatos de prospecção a qualquer momento. Se você encerrar a conta, apagamos os dados em até 30 dias, exceto o que a lei nos obrigar a guardar. Cópias de segurança mantidas pelos fornecedores são apagadas conforme as regras de cada um.</p>

      <H2>Cookies e armazenamento no navegador</H2>
      <p>Usamos só o armazenamento necessário para o site funcionar: a sessão de login e as suas preferências do painel. Na demonstração, os dados de exemplo ficam no seu navegador. Não usamos cookies de publicidade.</p>

      <H2>Seus direitos</H2>
      <p>Você pode pedir a confirmação de que tratamos seus dados, acesso, correção, anonimização ou exclusão, portabilidade, informação sobre com quem compartilhamos, e revogar o consentimento quando ele for a base (art. 18 da LGPD). Também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>
      <p>Se você é cliente ou contato de uma gestora que usa o painel, fale primeiro com ela, que é a controladora dos seus dados. Se precisar, nós ajudamos.</p>
      <p>Para qualquer pedido sobre dados pessoais, escreva para <Contato />. Respondemos em até 15 dias.</p>

      <H2>Segurança</H2>
      <p>Os dados viajam com criptografia (HTTPS). No banco, cada conta só acessa os próprios dados. Se houver um incidente de segurança que possa causar risco ou dano relevante, avisamos você e a ANPD.</p>

      <H2>Mudanças nesta política</H2>
      <p>Se mudarmos esta política, atualizamos a data no topo. Se a mudança for importante, avisamos por e-mail ou no painel.</p>
    </LegalPage>
  );
}
