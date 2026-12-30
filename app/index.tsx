import { Redirect } from 'expo-router';

/**
 * Rota raiz ("/") do Aplicativo & WebApp IBPM Carvalho Ramos:
 * Redireciona instantaneamente para "/inicio" tanto no Mobile quanto na Web.
 * O Site Institucional oficial fica dedicado em https://ibpm-carvalho-ramos.vercel.app.
 */
export default function AppRootRedirect() {
  return <Redirect href="/inicio" />;
}
