// Guías editoriales (generales y de un juego).
import type { Guide } from '@/lib/types';

export const GUIDES: Guide[] = [
  {
    slug: 'como-saber-si-tu-pc-corre-un-juego', title: 'Cómo saber si tu PC corre un juego', type: 'general', minutes: 5,
    description: 'CPU, RAM, GPU y disco explicados paso a paso.', art: ['#16a34a', '#0ea5e9'],
    sections: [
      { heading: '1. Mira cuánta RAM tienes', text: 'En Windows pulsa Ctrl + Shift + Esc, abre la pestaña Rendimiento y entra en Memoria. Arriba a la derecha verás la RAM total, por ejemplo 4 GB u 8 GB.' },
      { heading: '2. Revisa tu procesador y tu gráfica', text: 'En la misma ventana, entra en CPU para ver el modelo del procesador y en GPU para ver la gráfica. Si solo aparece una (por ejemplo Intel HD o UHD Graphics), tu PC usa gráfica integrada.' },
      { heading: '3. Comprueba el espacio libre', text: 'Abre Este equipo y mira cuánto espacio libre tiene el disco donde instalarás el juego. Deja siempre unos GB de margen.' },
      { heading: '4. Compara con los requisitos', text: 'En la ficha de cada juego mostramos los requisitos mínimos y recomendados que publica la tienda. Si cumples los mínimos, el juego debería abrir; con los recomendados tendrás una experiencia más fluida.', list: ['Cumples los mínimos: probablemente corre, a calidad baja.', 'Cumples los recomendados: debería correr con más fluidez.', 'No cumples los mínimos: no lo recomendamos.'] },
      { heading: '5. Recuerda: mínimos no es lo mismo que FPS', text: 'Los requisitos publicados indican si el juego abre, no cuántos fotogramas por segundo tendrás. Por eso, cuando probemos un juego, publicaremos el equipo y los ajustes usados.' },
    ],
  },
  {
    slug: 'brawlhalla-en-una-pc-modesta', title: 'Brawlhalla en una PC modesta: qué pide la tienda y qué es opcional', type: 'juego', gameSlug: 'brawlhalla', minutes: 4,
    description: 'Requisitos publicados, qué incluye gratis y consejos generales para ahorrar recursos.', art: ['#16a34a', '#0e7490'],
    sections: [
      { heading: 'Qué pide la tienda', text: 'Según la ficha de Steam, Brawlhalla pide 2 GB de RAM y 800 MB de espacio como mínimo. Lo recomendado son 4 GB de RAM, 2 GB de espacio y una conexión de banda ancha. La tienda no indica procesador ni gráfica.' },
      { heading: 'Es gratis, pero tiene compras', text: 'Se puede jugar sin pagar. La tienda ofrece de forma opcional paquetes de leyendas y cosméticos de pago; no los necesitas para empezar.', list: ['Gratis para jugar: sí.', 'Compras dentro del juego: sí, opcionales.', 'Español: disponible, según la tienda.'] },
      { heading: 'Consejos generales para PC modestas', text: 'Son consejos habituales, no pruebas propias de LowKey:', list: ['Cierra el navegador y otros programas antes de jugar.', 'Si el juego va lento, baja la resolución o la calidad gráfica en sus opciones.', 'Mantén los controladores de la gráfica actualizados.', 'Juega con el equipo enchufado y bien ventilado.'] },
      { heading: 'Dónde descargarlo', text: 'Descárgalo solo desde la tienda oficial. LowKey no aloja instaladores ni vende claves.' },
    ],
  },
  {
    slug: 'gratis-para-siempre-free-to-play-o-fin-de-semana', title: 'Gratis para siempre, free-to-play o fin de semana gratis', type: 'general', minutes: 4,
    description: 'Qué conservas y qué solo puedes probar.', art: ['#10b981', '#1e3a8a'],
    sections: [
      { heading: 'Gratis para siempre', text: 'El juego no tiene costo y lo puedes jugar completo sin pagar nada, sin fecha de vencimiento.' },
      { heading: 'Gratis por tiempo limitado', text: 'La tienda lo regala durante unos días. Si lo reclamas a tiempo, lo conservas para siempre aunque la promoción termine.' },
      { heading: 'Fin de semana gratis', text: 'Puedes jugarlo gratis durante el fin de semana, pero al terminar tendrías que comprarlo para seguir jugando. Es para probar, no para conservar.' },
      { heading: 'Free-to-play', text: 'Es gratis jugar, pero puede incluir compras opcionales dentro del juego. Fíjate en las limitaciones que indicamos en cada ficha.' },
    ],
  },
  {
    slug: 'tiendas-oficiales-y-claves-dudosas', title: 'Cómo reconocer tiendas oficiales y evitar claves dudosas', type: 'general', minutes: 6,
    description: 'Señales de alerta antes de pagar.', art: ['#f43f5e', '#4c1d95'],
    sections: [
      { heading: 'Compra siempre en la tienda oficial', text: 'LowKey no vende claves ni aloja instaladores. Siempre te enviamos a la ficha oficial del juego en tiendas como Steam, GOG, Epic Games o itch.io.' },
      { heading: 'Señales de alerta', text: 'Desconfía si ves alguna de estas cosas:', list: ['Un precio mucho más bajo que en todas las tiendas oficiales.', 'Una página que pide descargar un programa para “activar” el juego.', 'Pagos solo por transferencia o criptomonedas.', 'Vendedores desconocidos que ofrecen “claves” sueltas.'] },
      { heading: 'Antes de pagar', text: 'Comprueba la dirección web, que el pago se haga dentro de la tienda y que el juego quede en tu cuenta. Si dudas, no compres.' },
    ],
  },
];

export const getGuide = (slug: string): Guide | undefined => GUIDES.find((g) => g.slug === slug);
