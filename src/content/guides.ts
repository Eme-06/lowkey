import type { Guide } from '@/lib/types';

/* Guías de EJEMPLO. Las guías de un juego real se escriben con ajustes probados por el equipo. */
export const GUIDES: Guide[] = [
  {
    slug: 'como-saber-si-tu-pc-corre-un-juego', title: 'Cómo saber si tu PC corre un juego', type: 'general', minutes: 5,
    description: 'CPU, RAM, GPU y disco explicados paso a paso.', art: ['#16a34a', '#0ea5e9'],
    sections: [
      { heading: '1. Mira cuánta RAM tienes', text: 'En Windows pulsa Ctrl + Shift + Esc, abre la pestaña Rendimiento y entra en Memoria. Arriba a la derecha verás la RAM total, por ejemplo 4 GB u 8 GB.' },
      { heading: '2. Revisa tu procesador y tu gráfica', text: 'En la misma ventana, entra en CPU para ver el modelo del procesador y en GPU para ver la gráfica. Si solo aparece una (por ejemplo Intel HD o UHD Graphics), tu PC usa gráfica integrada.' },
      { heading: '3. Comprueba el espacio libre', text: 'Abre Este equipo y mira cuánto espacio libre tiene el disco donde instalarás el juego. Deja siempre unos GB de margen.' },
      { heading: '4. Compara con los requisitos', text: 'En la ficha de cada juego separamos los mínimos y los recomendados. Si cumples los mínimos, el juego debería abrir; con los recomendados tendrás una experiencia más fluida.', list: ['Cumples los mínimos: probablemente corre, a calidad baja.', 'Cumples los recomendados: debería correr con más fluidez.', 'No cumples los mínimos: no lo recomendamos.'] },
      { heading: '5. Recuerda: mínimos no es lo mismo que FPS', text: 'Los requisitos publicados indican si el juego abre, no cuántos fotogramas por segundo tendrás. Por eso, cuando probamos un juego, publicamos el equipo y los ajustes usados.' },
    ],
  },
  {
    slug: 'ajustes-neon-drifters', title: 'Neon Drifters en una PC de 4 GB: ajustes que funcionan', type: 'juego', gameSlug: 'neon-drifters', minutes: 6,
    description: 'Cómo configurar Neon Drifters para jugar fluido con gráfica integrada.', art: ['#16a34a', '#0e7490'],
    sections: [
      { heading: 'Antes de empezar', text: 'Neon Drifters pide 4 GB de RAM y gráfica integrada. Cierra el navegador y otros programas antes de jugar: con poca RAM es lo que más se nota.' },
      { heading: 'Ajustes recomendados', text: 'Estos ajustes de ejemplo suelen dar el mejor equilibrio en equipos modestos:', list: ['Resolución: 1280 × 720.', 'Calidad gráfica: mínima; sombras desactivadas.', 'Límite de FPS: 30 si notas tirones.', 'Modo ventana sin bordes desactivado (pantalla completa).'] },
      { heading: 'Si sigue yendo lento', text: 'Actualiza el controlador de la gráfica desde la web del fabricante y desactiva las aplicaciones que arrancan con Windows. Si aun así no corre bien, prueba un juego más ligero de nuestra lista de PC muy básica.' },
      { heading: 'Nota importante', text: 'Estos ajustes son una guía de ejemplo. Los resultados cambian según tu equipo y no sustituyen a los requisitos oficiales.' },
    ],
  },
  {
    slug: 'rally-barrio-primeras-carreras', title: 'Rally Barrio: tus primeras carreras y cómo ahorrar al comprarlo', type: 'juego', gameSlug: 'rally-barrio', minutes: 7,
    description: 'Controles básicos, consejos para ganar y dónde está más barato.', art: ['#10b981', '#065f46'],
    sections: [
      { heading: 'Controles básicos', text: 'Acelera y frena con las flechas o con W y S, y usa el freno de mano para las curvas cerradas de los barrios.' },
      { heading: 'Consejos para ganar', text: 'Practica cada pista con calma antes de buscar tiempo:', list: ['Frena antes de la curva, no en la curva.', 'Usa el impulso solo en rectas largas.', 'Repite las pistas cortas para ganar monedas rápido.'] },
      { heading: 'Dónde comprarlo', text: 'Rally Barrio está en varias tiendas oficiales con precios distintos. En su ficha comparamos GOG, Steam y Epic Games y marcamos el mejor precio para tu país.' },
      { heading: 'Si tu PC es modesta', text: 'Corre con gráfica integrada. Baja la resolución a 720p y la calidad de efectos si ves tirones.' },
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
    slug: 'colmado-rush-consejos', title: 'Colmado Rush: 6 consejos para ganar más rápido', type: 'juego', gameSlug: 'colmado-rush', minutes: 5,
    description: 'Cómo organizar tu colmado y subir de nivel sin perder clientes.', art: ['#eab308', '#b45309'],
    sections: [
      { heading: 'Organiza antes de abrir', text: 'Coloca los productos más vendidos cerca del mostrador: cada segundo de espera cuenta.' },
      { heading: 'Seis consejos rápidos', text: 'Lo que más ayuda en las primeras partidas:', list: ['Atiende primero a los clientes con prisa.', 'Mejora la nevera antes que la decoración.', 'No acumules fiado: baja tu caja.', 'Repón los productos antes de que se acaben.', 'Aprovecha la hora pico de la tarde.', 'Guarda monedas para el siguiente mejoramiento.'] },
      { heading: 'Es ligero', text: 'Corre con 4 GB de RAM y gráfica integrada, así que no necesitas ajustes especiales.' },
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
