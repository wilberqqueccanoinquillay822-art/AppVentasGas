import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: 'Inicio',
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="ventas"
        options={{
          title: 'Ventas',
        }}
      />

      <Stack.Screen
        name="inventario"
        options={{
          title: 'Inventario',
        }}
      />

      <Stack.Screen
        name="prestamos"
        options={{
          title: 'Préstamos',
        }}
      />

      <Stack.Screen
        name="gastos"
        options={{
          title: 'Gastos',
        }}
      />
    </Stack>
  );
}