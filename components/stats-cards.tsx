import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, BookOpen, TrendingUp } from 'lucide-react';

interface StatsCardsProps {
  totalStudents: number;
  activeStudents: number;
  totalSubjects: number;
}

export function StatsCards({ totalStudents, activeStudents, totalSubjects }: StatsCardsProps) {
  const stats = [
    {
      title: "Total Students",
      value: totalStudents,
      icon: Users,
      description: "All registered students",
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      title: "Active Students",
      value: activeStudents,
      icon: UserCheck,
      description: "Currently enrolled",
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      title: "Total Subjects",
      value: totalSubjects,
      icon: BookOpen,
      description: "Available courses",
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    },
    {
      title: "Attendance Rate",
      value: "95%",
      icon: TrendingUp,
      description: "Average this month",
      color: "text-orange-600",
      bgColor: "bg-orange-50"
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <div className={`${stat.bgColor} p-2 rounded-lg`}>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
              <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
