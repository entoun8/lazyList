import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { TaskInputForm } from '@/components/task-enhancer/task-input-form';

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">LazyList</CardTitle>
        </CardHeader>
        <CardContent>
          <TaskInputForm />
        </CardContent>
      </Card>
    </main>
  );
}
