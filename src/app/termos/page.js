import { site } from '@/site.config';
import { Contato, Empresa, H2, LegalPage } from '@/components/Legal';

export const metadata = { title: 'Termos de uso', description: `Regras de uso do site e do painel da ${site.name}.` };

// Rascunho para lançar. Peça a um advogado para revisar antes de atender clientes da saúde e do direito.
export default function Page() {
  return (
    <LegalPage title="Termos de uso">
      <p>Estes termos valem para quem cria uma conta no painel da {site.name}. Ao criar a conta, você concorda com eles e com a <a href="/privacidade" className="underline">Política de privacidade</a>. Prestadora do serviço: <Empresa />.</p>

      <H2>1. O serviço</H2>
      <p>O painel reúne quatro ferramentas para gestoras de social media: Performance (relatórios), Prospecção (análise de perfis e mensagens de abordagem), Aprovação (quadro e calendário com o cliente) e Conteúdo (gerador de roteiros com inteligência artificial). Os recursos de cada plano estão descritos no site.</p>

      <H2>2. Sua conta</H2>
      <ul className="list-disc pl-6 space-y-2">
        <li>Os dados do cadastro precisam ser verdadeiros, e a senha é pessoal.</li>
        <li>Você responde pelo que é feito na sua conta. Se perceber um acesso indevido, avise-nos em <Contato />.</li>
        <li>Você precisa ter 18 anos ou mais.</li>
      </ul>

      <H2>3. Uso permitido</H2>
      <p>Não é permitido usar o painel para enviar mensagens em massa ou spam, para coletar dados de forma automatizada, para conteúdo ilegal, ou para tentar burlar os limites e a segurança do sistema. Podemos suspender a conta que fizer isso.</p>

      <H2>4. Prospecção</H2>
      <p>A Prospecção ajuda você a analisar perfis públicos e a escrever a primeira mensagem. O envio é sempre manual, feito por você. Você é responsável por:</p>
      <ul className="list-disc pl-6 space-y-2">
        <li>ter uma base legal para tratar os dados dos contatos, normalmente o legítimo interesse, e usá-los só para a abordagem comercial;</li>
        <li>dizer na mensagem de onde veio o contato e respeitar quem pedir para não receber mais mensagens;</li>
        <li>seguir as regras do WhatsApp e do Instagram, sem disparos em massa;</li>
        <li>apagar os contatos que não tiverem interesse.</li>
      </ul>

      <H2>5. Conteúdo gerado por IA e regras das profissões</H2>
      <p>O gerador cria sugestões de roteiros com inteligência artificial. As sugestões podem conter erros e precisam ser revisadas antes da publicação. A publicação é decisão sua e do seu cliente.</p>
      <p>Clientes de profissões regulamentadas têm regras próprias de publicidade, como a OAB para advogados, o CFM para médicos e o CFP para psicólogos. O gerador inclui um resumo dessas regras quando reconhece a profissão do cliente, mas esse resumo não substitui as normas. É responsabilidade de quem publica conferir se o conteúdo segue essas regras.</p>

      <H2>6. Limites de uso</H2>
      <p>O gerador tem uma cota de gerações por conta por mês, de acordo com o plano, mostrada em Meu plano. Cada plano também tem um limite de clientes. Podemos ajustar os limites para manter o serviço estável. Se o limite mudar para pior no seu plano, avisamos antes.</p>

      <H2>7. Dados dos seus clientes (operação de dados)</H2>
      <p>Para os dados que você coloca no painel sobre clientes e contatos, você é a controladora, e a {site.name} é a operadora (LGPD, arts. 37 a 40). Nós nos comprometemos a:</p>
      <ul className="list-disc pl-6 space-y-2">
        <li>tratar esses dados só para oferecer o painel, conforme as suas instruções;</li>
        <li>manter sigilo e medidas de segurança adequadas;</li>
        <li>usar apenas os fornecedores listados na Política de privacidade (Supabase, Vercel e Anthropic), conforme os termos de serviço de cada um;</li>
        <li>avisar você sem demora em caso de incidente de segurança que envolva esses dados;</li>
        <li>ajudar você a atender pedidos dos titulares;</li>
        <li>apagar os dados quando a conta for encerrada, salvo obrigação legal.</li>
      </ul>
      <p>Você se compromete a só colocar no painel dados que tenha o direito de usar, e a informar os seus clientes que usa o painel para organizar o trabalho.</p>

      <H2>8. Planos, pagamento e cancelamento</H2>
      <p>Os preços e o que cada plano inclui estão no site. Você pode cancelar quando quiser, e o acesso continua até o fim do período já pago. Se você contratou pela internet, pode desistir em até 7 dias e receber o valor de volta (art. 49 do Código de Defesa do Consumidor).</p>

      <H2>9. Disponibilidade</H2>
      <p>Trabalhamos para manter o painel no ar, mas podem acontecer interrupções para manutenção ou por falhas de fornecedores. Recomendamos guardar uma cópia dos relatórios importantes.</p>

      <H2>10. Responsabilidade</H2>
      <p>Não respondemos por decisões tomadas com base nas sugestões do painel, pelo conteúdo publicado nas redes sociais, nem por bloqueios de conta causados pelo uso de WhatsApp ou Instagram fora das regras dessas plataformas. Nada nestes termos limita direitos que a lei garante ao consumidor.</p>

      <H2>11. Propriedade</H2>
      <p>O painel, a marca e o método da {site.name} são nossos. O conteúdo que você e os seus clientes criam no painel é de vocês.</p>

      <H2>12. Mudanças e contato</H2>
      <p>Se mudarmos estes termos, atualizamos a data no topo e avisamos sobre mudanças importantes. Dúvidas: <Contato />. Estes termos seguem a lei brasileira.</p>
    </LegalPage>
  );
}
