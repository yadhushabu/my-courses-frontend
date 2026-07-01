import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { getCourses } from "../services/courseService";

function ProgressBar({ progress }) {
  if (progress === null) {
    return <p className="text-xs text-gray-400 mt-3">No materials yet</p>;
  }
  return (
    <div className="mt-3">
      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
        <span>Progress</span>
        <span>{progress}%</span>
      </div>
      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-2 rounded-full transition-all duration-300"
          style={{
            width: `${progress}%`,
            backgroundColor: progress === 100 ? "#22c55e" : "#3b82f6",
          }}
        />
      </div>
    </div>
  );
}

function CourseCard({ course, onClick }) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-shadow cursor-pointer flex flex-col"
    >
      <div className="p-7 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-gray-800 truncate">
              {course.title}
            </h2>
            <p className="text-gray-500 text-sm mt-2 line-clamp-2">
              {course.description}
            </p>
          </div>
          {course.progress === 100 && (
            <span className="text-green-500 text-2xl shrink-0">✓</span>
          )}
        </div>

        {course.classroom ? (
          <span className="inline-block mt-4 text-xs bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full self-start">
            {course.classroom}
          </span>
        ) : (
          <span className="inline-block mt-4 text-xs bg-yellow-50 text-yellow-600 px-2.5 py-1 rounded-full self-start">
            Not yet assigned to a classroom
          </span>
        )}

        <div className="mt-5">
          <ProgressBar progress={course.progress} />
        </div>
      </div>
    </div>
  );
}

function MyCourses() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  const { data: courses, isLoading, isError } = useQuery({
    queryKey: ["courses"],
    queryFn: getCourses,
  });

  const filteredCourses = courses
    ?.filter((course) =>
      course.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((course) => {
      if (filter === "completed") return course.progress === 100;
      if (filter === "progress")
        return course.progress !== null && course.progress < 100;
      if (filter === "nomaterials") return course.progress === null;
      return true;
    });

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    queryClient.clear();
    navigate("/", { replace: true });
  };

  const filterButtons = [
    { key: "all", label: "All", activeClass: "bg-blue-600 text-white" },
    { key: "completed", label: "Completed", activeClass: "bg-green-600 text-white" },
    { key: "progress", label: "In Progress", activeClass: "bg-yellow-500 text-white" },
    { key: "nomaterials", label: "No Materials", activeClass: "bg-red-500 text-white" },
  ];

  if (isLoading) {
    return (
      <div className="w-full px-6 lg:px-10 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 rounded-xl bg-gray-100 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p className="text-gray-600 mb-4">
          Failed to load courses. Please try again.
        </p>
        <button
          onClick={() => navigate("/", { replace: true })}
          className="text-blue-600 underline"
        >
          Back to login
        </button>
      </div>
    );
  }

  return (
    <div className="w-full px-6 lg:px-10 py-8">
      {/* Header */}
      <div className="w-full flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>
          <p className="text-gray-500 text-sm mt-1">
            Continue learning where you left off.
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-500 hover:text-gray-800 transition-colors shrink-0"
        >
          Logout
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-3">
        {filterButtons.map((btn) => (
          <button
            key={btn.key}
            onClick={() => setFilter(btn.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === btn.key ? btn.activeClass : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Search — own row, below filters */}
      <div className="mb-6">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search courses..."
          className="w-full sm:w-96 px-4 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {!courses || courses.length === 0 ? (
        <p className="text-gray-500 text-sm mt-10 text-center">
          You're not enrolled in any courses yet.
        </p>
      ) : (
        <>
          <p className="text-gray-500 text-sm mb-6">
            {courses.length} course{courses.length !== 1 ? "s" : ""} enrolled
          </p>

          {filteredCourses?.length === 0 ? (
            <p className="text-gray-500 text-sm text-center mt-10">
              No courses match your search or filter.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses?.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onClick={() => navigate(`/courses/${course.id}`)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MyCourses;