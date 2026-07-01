import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCourseDetail,
  toggleMaterialComplete,
} from "../services/courseService";

function StatusBadge({ status }) {
  const styles = {
    published: "bg-gray-100 text-gray-600",
    submitted: "bg-yellow-50 text-yellow-700",
    evaluated: "bg-green-50 text-green-700",
  };
  const style = styles[status?.toLowerCase()] || "bg-gray-100 text-gray-600";
  return (
    <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${style}`}>
      {status}
    </span>
  );
}

function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: course, isLoading, isError } = useQuery({
    queryKey: ["course", id],
    queryFn: () => getCourseDetail(id),
  });

  const mutation = useMutation({
    mutationFn: toggleMaterialComplete,
    onSuccess: () => {
      queryClient.invalidateQueries(["course", id]);
      queryClient.invalidateQueries(["courses"]);
    },
  });

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    queryClient.clear();
    navigate("/", { replace: true });
  };

  if (isLoading) {
    return (
      <div className="w-full px-6 lg:px-10 py-8">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="animate-pulse h-8 w-40 rounded-lg bg-gray-100" />
          <div className="animate-pulse h-10 w-2/3 rounded-lg bg-gray-100" />
          <div className="animate-pulse h-24 rounded-xl bg-gray-100" />
          <div className="animate-pulse h-40 rounded-xl bg-gray-100" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full px-6 py-24 text-center">
        <h2 className="text-red-600 text-xl font-semibold">
          Failed to load course.
        </h2>
        <p className="text-gray-500 text-sm mt-2">
          Something went wrong while fetching this course. Please try again.
        </p>
        <button
          onClick={() => navigate("/courses")}
          className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          Back to My Courses
        </button>
      </div>
    );
  }

  return (
    <div className="w-full px-6 lg:px-10 py-8">
      <div className="max-w-5xl mx-auto">
        {/* Back + Logout */}
        <div className="w-full flex items-center justify-between mb-6">
          <button
            onClick={() => navigate("/courses")}
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
          >
            <span aria-hidden="true">←</span> Back to My Courses
          </button>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-gray-800 transition-colors shrink-0"
          >
            Logout
          </button>
        </div>

        {/* Header */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6 sm:p-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {course.title}
          </h1>
          <p className="text-gray-500 mt-2">{course.description}</p>

          <div className="mt-4">
            {course.classroom ? (
              <span className="inline-block bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
                {course.classroom}
              </span>
            ) : (
              <span className="inline-block bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full text-sm">
                Not yet assigned to a classroom
              </span>
            )}
          </div>

          {/* Progress */}
          <div className="mt-6">
            <div className="flex justify-between text-sm text-gray-500 mb-1.5">
              <span>Progress</span>
              <span>{course.progress ?? 0}%</span>
            </div>
            <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  course.progress === 100 ? "bg-green-500" : "bg-blue-500"
                }`}
                style={{ width: `${course.progress ?? 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Faculty */}
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Faculty
          </h2>

          {course.faculty.length === 0 ? (
            <p className="text-gray-500 text-sm">No faculty assigned yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {course.faculty.map((teacher) => (
                <div
                  key={teacher.id}
                  className="flex items-center gap-3 border border-gray-100 bg-white rounded-lg p-4 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold shrink-0">
                    {teacher.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{teacher.name}</p>
                    <p className="text-gray-500 text-sm">{teacher.designation}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Live Classes */}
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Live Classes
          </h2>

          {course.live_classes.length === 0 ? (
            <p className="text-gray-500 text-sm">No live classes scheduled.</p>
          ) : (
            <div className="space-y-3">
              {course.live_classes.map((live) => (
                <div
                  key={live.id}
                  className="border border-gray-100 bg-white rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div>
                    <h3 className="font-medium text-gray-800">{live.title}</h3>
                    <p className="text-gray-500 text-sm mt-0.5">
                      {new Date(live.scheduled_at).toLocaleString()}
                    </p>
                  </div>
                  <a
                    href={live.meeting_link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-center bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors shrink-0"
                  >
                    Join Meeting
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Study Materials */}
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Study Materials
          </h2>

          {course.study_materials.length === 0 ? (
            <p className="text-gray-500 text-sm">No materials available.</p>
          ) : (
            <div className="space-y-3">
              {course.study_materials.map((material) => {
                const isPending =
                  mutation.isPending && mutation.variables === material.id;
                return (
                  <div
                    key={material.id}
                    className="border border-gray-100 bg-white rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-medium text-gray-800">
                        {material.title}
                      </h3>
                      <p className="text-gray-500 text-sm mt-0.5">
                        {material.folder}
                      </p>
                    </div>

                    <button
                      onClick={() => mutation.mutate(material.id)}
                      disabled={isPending}
                      className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors shrink-0 ${
                        material.completed
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-blue-600 hover:bg-blue-700"
                      } ${isPending ? "opacity-60 cursor-not-allowed" : ""}`}
                    >
                      {isPending
                        ? "Saving..."
                        : material.completed
                        ? "Completed"
                        : "Mark Complete"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {mutation.isError && (
            <p className="text-red-500 text-sm mt-3">
              Couldn't update that material. Please try again.
            </p>
          )}
        </section>

        {/* Assignments */}
        <section className="mt-10 mb-10">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Assignments
          </h2>

          {course.assignments.length === 0 ? (
            <p className="text-gray-500 text-sm">No assignments yet.</p>
          ) : (
            <div className="space-y-3">
              {course.assignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="border border-gray-100 bg-white rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div>
                    <h3 className="font-medium text-gray-800">
                      {assignment.title}
                    </h3>
                    <p className="text-gray-500 text-sm mt-0.5">
                      Due{" "}
                      {new Date(assignment.due_date).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={assignment.display_status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default CourseDetails;