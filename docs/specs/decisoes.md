# Decisões de negócio

Cada linha é uma decisão que define uma regra. **Padrão** = adotada na reescrita do app para resolver o que o app antigo deixava ambíguo, ainda sujeita a veto. **Confirmada** = o responsável pelo negócio decidiu. Ao mudar uma decisão, não apague a linha: marque como substituída e aponte a nova.

| ID | Decisão | Situação | Regra |
|---|---|---|---|
| D-01 | A meta conta todo vídeo enviado no mês, menos os recusados (conta já Em análise) | Confirmada em 05/12/2026 | MET-02 |
| D-02 | O recusado pode ser reenviado uma vez; o reenvio é um vídeo novo ligado a ele | Confirmada em 05/12/2026 | ENV-05 |
| D-03 | Pronto vira Publicado sozinho quando chega a data de publicação; o gestor não confirma a postagem | Confirmada em 05/12/2026 | VID-07 |
| D-04 | Mudar a meta não muda o passado: cada mês fechado usa a meta que valia nele | Confirmada em 05/12/2026; implementada na spec 001 | MET-06, spec 001 |
| D-05 | A meta nova vale já no mês em que foi mudada | Confirmada em 05/12/2026; implementada na spec 001 | MET-06, spec 001 |
| D-06 | O gestor pode recusar em Aprovado e em Em edição, com motivo visível ao parceiro | Confirmada em 05/12/2026 | VID-03 |
| D-07 | Alerta de espera: 3 dias em Em análise, 14 em Aprovado, 14 em Em edição | Confirmada em 05/12/2026 | VID-08 |
| D-08 | Cupom que bate a meta de vendas depois da validade conta como "Meta atingida" | **Em aberto**: fica como está até decidir | BEN-07 |
| D-09 | O app Flutter continua em uso (repositório FlutterFlow) e grava no mesmo banco; o app novo precisa tolerar dados gravados por ele | Informada em 05/12/2026 | princípio 1, RNF-01 |
| D-10 | Possível parceiro entra, mas vê "Acesso ainda não liberado" até o admin trocar o papel | Padrão | ACE-02 |
| D-11 | Não existe autocadastro; só o admin cria contas, com convite por e-mail. O WhatsApp de aviso não leva senha | Padrão | ACE-04 |
| D-12 | Meses cobrados desde o mês seguinte ao cadastro, sem compensação entre meses; "atrasado" é o último mês fechado abaixo da meta | Padrão | MET-04, MET-05 |
| D-13 | Recusa exige motivo de pelo menos 5 caracteres | Padrão | VID-03 |
| D-14 | Arquivo enviado pelo admin vai para a pasta do dono, não para a de quem subiu | Padrão | domínio (Storage) |
| D-15 | A conta Teste entra nas três áreas e, nas regras, vale como admin, gestor e parceiro | Padrão | ACE-01 |
| D-16 | Termo de imagem obrigatório para quem tem área de parceiro, versionado; aceite antigo sem versão vale como versão 1 | Padrão | ACE-05 |
| D-17 | Usuário não é apagado, só desativado | Padrão | ACE-03 |
| D-18 | Trocar e-mail só pelo Firebase Console | Padrão | ACE-06 |
| D-19 | Os brutos continuam guardados depois da entrega; o admin pode apagar cada arquivo | Padrão | VID-06, VID-11 |
| D-20 | Catálogos continuam ligados por nome, por compatibilidade com o Flutter | Padrão | CAD-01 |
| D-21 | CSV com separador `;` e BOM, para o Excel em português | Padrão | CAD-04 |
| D-22 | Upload em MP4 ou MOV, até 5 arquivos por vídeo, até 2 GB cada | Padrão | ENV-02 |
| D-23 | `relatorio_user`, ranking e notificação geral não são implementados (eram telas de mentira no Flutter) | Padrão | — |

## O que ficou de fora

Limites conhecidos do app (sem backend, testes, fonte, aparelho real) estão na seção "O que ficou de fora" do [README do projeto](../../README.md#o-que-ficou-de-fora).
