import { Student } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface RecentStudentsProps {
  students: Student[];
}

export function RecentStudents({ students }: RecentStudentsProps) {
  if (students.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No students added yet.</p>
        <Link href="/students">
          <Button className="mt-4">Add Your First Student</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {students.map((student) => (
        <Link 
          key={student.id} 
          href={`/students/${student.id}`}
          className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <div className="flex items-center gap-4">
            <Avatar>
              <AvatarImage src={student.photo_url || undefined} alt={student.name} />
              <AvatarFallback className="bg-blue-100 text-blue-600">
                {student.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-gray-900">{student.name}</p>
              <p className="text-sm text-gray-500">{student.admission_no}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm text-gray-600">{student.email}</p>
              <p className="text-xs text-gray-500">{new Date(student.enrollment_date).toLocaleDateString()}</p>
            </div>
            <Badge variant={student.status === 'active' ? 'default' : 'secondary'}>
              {student.status}
            </Badge>
          </div>
        </Link>
      ))}
    </div>
  );
}
