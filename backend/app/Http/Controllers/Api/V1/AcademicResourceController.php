<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\AuditLog;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\HomeroomAssignment;
use App\Models\HomeroomRecord;
use App\Models\Level;
use App\Models\Question;
use App\Models\ReportCard;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentAssessment;
use App\Models\StudentEnrollment;
use App\Models\StudentSubjectGrade;
use App\Models\Subject;
use App\Models\SubjectOffering;
use App\Models\Teacher;
use App\Models\TeacherAssignment;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AcademicResourceController extends Controller
{
    private const RESOURCES = [
        'academic-years' => [AcademicYear::class, ['semesters', 'classrooms'], ['name' => 'string|max:100', 'starts_on' => 'date|nullable', 'ends_on' => 'date|nullable', 'is_active' => 'boolean', 'is_default' => 'boolean'], ['name'], ['name' => 'academic_years']],
        'semesters' => [Semester::class, ['academicYear'], ['academic_year_id' => 'integer|exists:academic_years,id', 'name' => 'string|max:100', 'starts_on' => 'date|nullable', 'ends_on' => 'date|nullable', 'is_active' => 'boolean'], ['academic_year_id', 'name']],
        'levels' => [Level::class, ['grades'], ['name' => 'string|max:80', 'sort_order' => 'integer|min:0', 'is_active' => 'boolean'], ['name'], ['name' => 'levels']],
        'grades' => [Grade::class, ['level'], ['level_id' => 'integer|exists:levels,id', 'name' => 'string|max:80', 'sort_order' => 'integer|min:0', 'is_active' => 'boolean'], ['level_id', 'name']],
        'classrooms' => [Classroom::class, ['academicYear', 'grade.level'], ['academic_year_id' => 'integer|exists:academic_years,id', 'grade_id' => 'integer|exists:grades,id', 'name' => 'string|max:100', 'is_active' => 'boolean'], ['academic_year_id', 'grade_id', 'name']],
        'students' => [Student::class, ['enrollments.classroom.grade.level'], ['student_number' => 'string|max:80|nullable', 'name' => 'string|max:160', 'date_of_birth' => 'date|nullable', 'status' => 'in:active,inactive'], ['name'], ['student_number' => 'students']],
        'teachers' => [Teacher::class, ['assignments.classroom', 'assignments.subject', 'homeroomAssignments.classroom'], ['teacher_number' => 'string|max:80|nullable', 'name' => 'string|max:160', 'email' => 'email|max:190|nullable', 'phone' => 'string|max:50|nullable', 'status' => 'in:active,inactive'], ['name'], ['teacher_number' => 'teachers']],
        'subjects' => [Subject::class, ['assignments.classroom', 'assignments.semester'], ['code' => 'string|max:60|nullable', 'name' => 'string|max:160', 'kitab' => 'string|max:160|nullable', 'kkm' => 'numeric|min:0|max:100|nullable', 'is_active' => 'boolean'], ['name'], ['code' => 'subjects']],
        'subject-offerings' => [SubjectOffering::class, ['grade.level', 'subject'], ['grade_id' => 'integer|exists:grades,id', 'subject_id' => 'integer|exists:subjects,id', 'is_active' => 'boolean'], ['grade_id', 'subject_id']],
        'enrollments' => [StudentEnrollment::class, ['student', 'classroom.grade.level', 'academicYear', 'semester'], ['student_id' => 'integer|exists:students,id', 'classroom_id' => 'integer|exists:classrooms,id', 'semester_id' => 'integer|exists:semesters,id', 'status' => 'in:active,inactive'], ['student_id', 'classroom_id', 'semester_id', 'status']],
        'teacher-assignments' => [TeacherAssignment::class, ['teacher', 'classroom.grade.level', 'subject', 'semester.academicYear'], ['teacher_id' => 'integer|exists:teachers,id', 'classroom_id' => 'integer|exists:classrooms,id', 'subject_id' => 'integer|exists:subjects,id', 'semester_id' => 'integer|exists:semesters,id', 'is_active' => 'boolean'], ['teacher_id', 'classroom_id', 'subject_id', 'semester_id']],
        'homeroom-assignments' => [HomeroomAssignment::class, ['teacher', 'classroom.grade.level', 'semester.academicYear'], ['teacher_id' => 'integer|exists:teachers,id', 'classroom_id' => 'integer|exists:classrooms,id', 'semester_id' => 'integer|exists:semesters,id', 'is_active' => 'boolean'], ['teacher_id', 'classroom_id', 'semester_id']],
        'subject-grades' => [StudentSubjectGrade::class, ['enrollment.student', 'assignment.teacher', 'assignment.subject', 'assignment.classroom'], ['student_enrollment_id' => 'integer|exists:student_enrollments,id', 'teacher_assignment_id' => 'integer|exists:teacher_assignments,id', 'component_name' => 'string|max:100', 'raw_score' => 'numeric|min:0|max:100', 'predicate' => 'in:A,B,C+,C,D', 'note' => 'string|max:2000|nullable'], ['student_enrollment_id', 'teacher_assignment_id', 'component_name', 'raw_score', 'predicate']],
        'student-assessments' => [StudentAssessment::class, ['enrollment.student', 'enrollment.classroom.grade.level', 'semester.academicYear'], ['student_enrollment_id' => 'integer|exists:student_enrollments,id', 'semester_id' => 'integer|exists:semesters,id', 'category' => 'in:local_content,other', 'name' => 'string|max:160', 'raw_score' => 'numeric|min:0|max:100|nullable', 'predicate' => 'in:A,B,C+,C,D|nullable', 'kkm' => 'numeric|min:0|max:100|nullable', 'note' => 'string|max:2000|nullable'], ['student_enrollment_id', 'semester_id', 'category', 'name']],
        'homeroom-records' => [HomeroomRecord::class, ['enrollment.student', 'enrollment.classroom', 'semester'], ['student_enrollment_id' => 'integer|exists:student_enrollments,id', 'semester_id' => 'integer|exists:semesters,id', 'personality_assessments' => 'array|nullable', 'personality_assessments.spiritual.rating' => 'nullable|in:A,B,C,D', 'personality_assessments.spiritual.description' => 'nullable|string|max:2000', 'personality_assessments.social.rating' => 'nullable|in:A,B,C,D', 'personality_assessments.social.description' => 'nullable|string|max:2000', 'personality_assessments.personality.Sikap' => 'nullable|in:A,B,C,D', 'personality_assessments.personality.Kerajinan' => 'nullable|in:A,B,C,D', 'personality_assessments.personality.Kebersihan' => 'nullable|in:A,B,C,D', 'attendance_summary' => 'array|nullable', 'attendance_summary.sakit' => 'integer|min:0', 'attendance_summary.izin' => 'integer|min:0', 'attendance_summary.tanpa_keterangan' => 'integer|min:0', 'development_notes' => 'string|max:5000|nullable'], ['student_enrollment_id', 'semester_id']],
        'report-cards' => [ReportCard::class, ['classroom.grade.level', 'semester.academicYear', 'statusHistories'], ['classroom_id' => 'integer|exists:classrooms,id', 'semester_id' => 'integer|exists:semesters,id', 'status' => 'in:draft', 'review_note' => 'string|max:2000|nullable'], ['classroom_id', 'semester_id']],
        'questions' => [Question::class, ['subject', 'grade.level', 'semester.academicYear', 'teacher'], ['subject_id' => 'integer|exists:subjects,id', 'grade_id' => 'integer|exists:grades,id|nullable', 'semester_id' => 'integer|exists:semesters,id|nullable', 'teacher_id' => 'integer|exists:teachers,id|nullable', 'type' => 'in:multiple_choice,short_answer,essay', 'topic' => 'string|max:160|nullable', 'content' => 'string|max:10000', 'options' => 'array|nullable', 'answer_key' => 'string|max:5000|nullable'], ['subject_id', 'type', 'content']],
        'users' => [User::class, ['teacher'], ['teacher_id' => 'integer|exists:teachers,id|nullable', 'name' => 'string|max:160', 'email' => 'email|max:190', 'password' => 'string|min:8|nullable', 'is_admin' => 'boolean', 'is_active' => 'boolean'], ['name', 'email', 'is_admin', 'is_active'], ['email' => 'users', 'teacher_id' => 'users']],
    ];

    public function index(Request $request, string $resource): JsonResponse
    {
        $this->authorizeResource($request, $resource, 'index');
        $spec = $this->spec($resource);
        /** @var class-string<Model> $modelClass */
        $modelClass = $spec[0];
        $query = $modelClass::query()->with($spec[1]);
        $this->scopeForUser($query, $request, $resource);

        $gradeScopedResources = ['enrollments', 'teacher-assignments', 'homeroom-assignments', 'report-cards'];
        if ($request->filled('grade_id') && in_array($resource, $gradeScopedResources, true)) {
            $query->whereHas('classroom', fn ($classrooms) => $classrooms->where('grade_id', $request->query('grade_id')));
        }
        if ($resource === 'questions' && $request->filled('level_id')) {
            $query->whereHas('grade', fn (Builder $grades) => $grades->where('level_id', $request->query('level_id')));
        }
        if ($resource === 'questions' && $request->filled('academic_year_id')) {
            $query->whereHas('semester', fn (Builder $semesters) => $semesters->where('academic_year_id', $request->query('academic_year_id')));
        }

        if ($search = trim((string) $request->query('q', ''))) {
            $columns = $this->searchColumns($resource);
            $query->where(function ($nested) use ($columns, $search): void {
                foreach ($columns as $index => $column) {
                    $method = $index === 0 ? 'where' : 'orWhere';
                    $nested->{$method}($column, 'like', '%'.$search.'%');
                }
            });
        }

        foreach (['academic_year_id', 'semester_id', 'level_id', 'grade_id', 'classroom_id', 'teacher_id', 'student_id', 'student_enrollment_id', 'teacher_assignment_id', 'subject_id', 'status'] as $filter) {
            $gradeFilterAlreadyApplied = $filter === 'grade_id' && in_array($resource, $gradeScopedResources, true);
            if ($request->filled($filter) && ! $gradeFilterAlreadyApplied && in_array($filter, array_keys((new $modelClass)->getFillable()), true)) {
                $query->where($filter, $request->query($filter));
            }
        }

        $pageSize = min(max($request->integer('per_page', 25), 1), 100);
        $page = $query->orderByDesc('id')->paginate($pageSize);
        if ($resource === 'users') {
            $page->getCollection()->each(function (Model $model): void {
                if ($model instanceof User) {
                    $model->syncTeacherRoles();
                }
            });
        }

        return response()->json($page);
    }

    public function resolveClassroom(Request $request): JsonResponse
    {
        $this->authorizeResource($request, 'classrooms', 'resolve');
        $data = $request->validate([
            'grade_id' => 'required|integer|exists:grades,id',
            'academic_year_id' => 'required|integer|exists:academic_years,id',
        ]);
        $grade = Grade::query()->findOrFail($data['grade_id']);
        $classroom = Classroom::query()
            ->where('grade_id', $grade->id)
            ->where('academic_year_id', $data['academic_year_id'])
            ->orderByDesc('is_active')
            ->orderBy('id')
            ->first();

        if ($classroom === null) {
            $classroom = DB::transaction(function () use ($grade, $data): Classroom {
                $created = Classroom::query()->create([
                    'academic_year_id' => $data['academic_year_id'],
                    'grade_id' => $grade->id,
                    'name' => $grade->name,
                    'is_active' => true,
                ]);
                $this->audit('classrooms', $created->id, 'created', null, $created->fresh()->toArray());

                return $created;
            });
        }

        return response()->json(['data' => $classroom->load('grade.level')]);
    }

    public function show(Request $request, string $resource, int $id): JsonResponse
    {
        $this->authorizeResource($request, $resource, 'show');
        $spec = $this->spec($resource);
        $query = $spec[0]::with($spec[1]);
        $this->scopeForUser($query, $request, $resource);
        $model = $query->findOrFail($id);

        return response()->json(['data' => $model]);
    }

    public function store(Request $request, string $resource): JsonResponse
    {
        $this->authorizeResource($request, $resource, 'store');
        $spec = $this->spec($resource);
        $data = $this->validatedData($request, $resource, $spec, null);
        $data = $this->prepareUserData($resource, $data);
        $data = $this->prepareQuestionData($request, $resource, $data);
        $data = $this->applyEnrollmentSemester($resource, $data);
        $this->authorizeMutationData($request, $resource, $data);
        if ($resource === 'academic-years' && ! AcademicYear::query()->where('is_default', true)->exists()) {
            $data['is_default'] = true;
        }
        $this->validateContext($resource, $data);

        $model = DB::transaction(function () use ($spec, $data, $resource): Model {
            $created = $spec[0]::create($data);
            if ($created instanceof User) {
                $created->syncTeacherRoles();
            }
            if ($resource === 'academic-years' && filter_var($data['is_default'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
                AcademicYear::query()->where('id', '!=', $created->id)->update(['is_default' => false]);
            }
            $this->audit($resource, $created->id, 'created', null, $created->fresh()->toArray());

            if ($created instanceof ReportCard) {
                $created->statusHistories()->create(['from_status' => null, 'to_status' => 'draft']);
            }

            return $created->load($spec[1]);
        });

        return response()->json(['data' => $model], 201);
    }

    public function update(Request $request, string $resource, int $id): JsonResponse
    {
        $this->authorizeResource($request, $resource, 'update');
        $spec = $this->spec($resource);
        $query = $spec[0]::query();
        $this->scopeForUser($query, $request, $resource);
        $model = $query->findOrFail($id);
        $data = $this->validatedData($request, $resource, $spec, $id);
        $data = $this->prepareUserData($resource, array_merge($model->getAttributes(), $data));
        $data = $this->prepareQuestionData($request, $resource, $data);
        $data = $this->applyEnrollmentSemester($resource, array_merge($model->getAttributes(), $data));
        $this->authorizeMutationData($request, $resource, array_merge($model->getAttributes(), $data));
        if ($resource === 'academic-years' && $model->is_default && array_key_exists('is_default', $data) && ! filter_var($data['is_default'], FILTER_VALIDATE_BOOLEAN)) {
            throw ValidationException::withMessages(['is_default' => 'Tetapkan tahun ajaran lain sebagai default sebelum menonaktifkan default saat ini.']);
        }
        $this->validateContext($resource, array_merge($model->getAttributes(), $data));

        $updated = DB::transaction(function () use ($request, $resource, $model, $data, $spec): Model {
            $locked = $model->newQuery()->lockForUpdate()->findOrFail($model->id);
            $before = $locked->toArray();

            if (in_array('version', $locked->getFillable(), true)) {
                $expectedVersion = $request->integer('expected_version');
                if ($expectedVersion > 0 && $expectedVersion !== (int) $locked->version) {
                    abort(409, 'Data ini sudah berubah. Muat ulang sebelum menyimpan.');
                }
                $data['version'] = (int) $locked->version + 1;
            }

            $locked->fill($data)->save();
            if ($locked instanceof User) {
                $locked->syncTeacherRoles();
            }
            if ($resource === 'academic-years' && filter_var($data['is_default'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
                AcademicYear::query()->where('id', '!=', $locked->id)->update(['is_default' => false]);
            }
            $this->audit($resource, $locked->id, 'updated', $before, $locked->fresh()->toArray());

            return $locked->fresh()->load($spec[1]);
        });

        return response()->json(['data' => $updated]);
    }

    public function destroy(Request $request, string $resource, int $id): JsonResponse
    {
        $this->authorizeResource($request, $resource, 'destroy');
        $spec = $this->spec($resource);
        $query = $spec[0]::query();
        $this->scopeForUser($query, $request, $resource);
        $model = $query->findOrFail($id);

        if ($model instanceof ReportCard) {
            abort(409, 'Rapor harus dipertahankan untuk menjaga riwayat.');
        }

        $before = $model->toArray();
        if (in_array('is_active', $model->getFillable(), true)) {
            $model->forceFill(['is_active' => false])->save();
            $this->audit($resource, $model->id, 'archived', $before, $model->fresh()->toArray());
        } elseif (in_array('status', $model->getFillable(), true)) {
            $model->forceFill(['status' => 'inactive'])->save();
            $this->audit($resource, $model->id, 'archived', $before, $model->fresh()->toArray());
        } else {
            try {
                DB::transaction(function () use ($model, $resource, $before): void {
                    $model->delete();
                    $this->audit($resource, $model->id, 'deleted', $before, null);
                });
            } catch (QueryException) {
                abort(409, 'Data ini masih digunakan oleh catatan akademik dan tidak dapat dihapus.');
            }
        }

        return response()->json(['message' => 'Data berhasil diarsipkan atau dihapus.']);
    }

    private function authorizeResource(Request $request, string $resource, string $action): void
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->is_active, 403);
        $user->syncTeacherRoles();

        if (in_array('admin_yayasan', $user->roles ?? [], true)) {
            return;
        }

        $readOnlyResources = [
            'guru_mapel' => ['teacher-assignments', 'subjects', 'subject-offerings', 'levels', 'grades', 'semesters', 'enrollments', 'questions', 'subject-grades'],
            'wali_kelas' => ['homeroom-assignments', 'enrollments', 'teacher-assignments', 'subject-grades', 'homeroom-records', 'student-assessments', 'report-cards', 'semesters', 'grades', 'levels'],
        ];
        $writeResources = [
            'guru_mapel' => ['questions', 'subject-grades'],
            'wali_kelas' => ['homeroom-records', 'student-assessments'],
        ];

        if ($action === 'resolve') {
            abort(403, 'Hanya admin yayasan yang dapat menyiapkan kelas.');
        }

        $hasReadAccess = false;
        foreach ($user->roles ?? [] as $role) {
            if (in_array($resource, $readOnlyResources[$role] ?? [], true)) {
                $hasReadAccess = true;
            }
            if (in_array($resource, $writeResources[$role] ?? [], true)) {
                $hasReadAccess = true;
            }
        }

        abort_unless($hasReadAccess, 403, 'Akun Anda tidak memiliki akses ke modul ini.');

        if (in_array($action, ['store', 'update', 'destroy'], true)) {
            $canWrite = collect($user->roles ?? [])->contains(fn (string $role): bool => in_array($resource, $writeResources[$role] ?? [], true));
            abort_unless($canWrite, 403, 'Akun Anda hanya dapat melihat data pada modul ini.');
        }

        if (in_array('guru_mapel', $user->roles ?? [], true) && in_array($resource, ['teacher-assignments', 'subjects', 'levels', 'grades', 'semesters', 'enrollments', 'questions', 'subject-grades'], true)) {
            $this->teacherForUser($user);
        }
        if (in_array('wali_kelas', $user->roles ?? [], true)) {
            $this->teacherForUser($user);
        }
    }

    private function scopeForUser(Builder $query, Request $request, string $resource): void
    {
        $user = $request->user();
        if (! $user instanceof User || in_array('admin_yayasan', $user->roles ?? [], true)) {
            return;
        }

        if (in_array('guru_mapel', $user->roles ?? [], true)) {
            $teacher = $this->teacherForUser($user);
            $assignments = TeacherAssignment::query()->where('teacher_id', $teacher->id)->where('is_active', true);

            match ($resource) {
                'teacher-assignments' => $query->where('teacher_id', $teacher->id),
                'subjects' => $query->whereHas('assignments', fn (Builder $assignmentsQuery) => $assignmentsQuery->where('teacher_id', $teacher->id)->where('is_active', true)),
                'subject-offerings' => $query->where('is_active', true)->whereExists(function (QueryBuilder $assignmentsQuery) use ($teacher): void {
                    $assignmentsQuery->selectRaw('1')
                        ->from('teacher_assignments')
                        ->join('classrooms', 'classrooms.id', '=', 'teacher_assignments.classroom_id')
                        ->whereColumn('teacher_assignments.subject_id', 'subject_offerings.subject_id')
                        ->whereColumn('classrooms.grade_id', 'subject_offerings.grade_id')
                        ->where('teacher_assignments.teacher_id', $teacher->id)
                        ->where('teacher_assignments.is_active', true);
                }),
                'grades' => $query->whereHas('classrooms.teacherAssignments', fn (Builder $assignmentsQuery) => $assignmentsQuery->where('teacher_id', $teacher->id)->where('is_active', true)),
                'levels' => $query->whereHas('grades.classrooms.teacherAssignments', fn (Builder $assignmentsQuery) => $assignmentsQuery->where('teacher_id', $teacher->id)->where('is_active', true)),
                'semesters' => $query->whereHas('teacherAssignments', fn (Builder $assignmentsQuery) => $assignmentsQuery->where('teacher_id', $teacher->id)->where('is_active', true)),
                'enrollments' => $query->whereIn('classroom_id', (clone $assignments)->select('classroom_id')),
                'questions' => $query->whereIn('subject_id', (clone $assignments)->select('subject_id')),
                'subject-grades' => $query->whereHas('assignment', fn (Builder $assignmentQuery) => $assignmentQuery->where('teacher_id', $teacher->id)->where('is_active', true)),
                default => null,
            };

            return;
        }

        if (! in_array('wali_kelas', $user->roles ?? [], true)) {
            return;
        }

        $teacher = $this->teacherForUser($user);
        $homeroomAssignments = HomeroomAssignment::query()
            ->where('teacher_id', $teacher->id)
            ->where('is_active', true);
        if ($request->filled('semester_id')) {
            $homeroomAssignments->where('semester_id', $request->query('semester_id'));
        }
        $classroomIds = (clone $homeroomAssignments)->select('classroom_id');
        $semesterIds = (clone $homeroomAssignments)->select('semester_id');

        match ($resource) {
            'homeroom-assignments' => $query->where('teacher_id', $teacher->id),
            'enrollments' => $query->whereIn('classroom_id', $classroomIds),
            'teacher-assignments' => $query->whereIn('classroom_id', $classroomIds)->whereIn('semester_id', $semesterIds),
            'subject-grades' => $query->whereHas('assignment', fn (Builder $assignmentQuery) => $assignmentQuery->whereIn('classroom_id', $classroomIds)->whereIn('semester_id', $semesterIds)),
            'homeroom-records' => $query->whereIn('semester_id', $semesterIds)->whereHas('enrollment', fn (Builder $enrollmentQuery) => $enrollmentQuery->whereIn('classroom_id', $classroomIds)),
            'student-assessments' => $query->whereIn('semester_id', $semesterIds)->whereHas('enrollment', fn (Builder $enrollmentQuery) => $enrollmentQuery->whereIn('classroom_id', $classroomIds)),
            'report-cards' => $query->whereIn('classroom_id', $classroomIds)->whereIn('semester_id', $semesterIds),
            'semesters' => $query->whereIn('id', $semesterIds),
            'grades' => $query->whereHas('classrooms', fn (Builder $classroomQuery) => $classroomQuery->whereIn('id', $classroomIds)),
            'levels' => $query->whereHas('grades.classrooms', fn (Builder $classroomQuery) => $classroomQuery->whereIn('id', $classroomIds)),
            default => null,
        };
    }

    private function authorizeMutationData(Request $request, string $resource, array $data): void
    {
        $user = $request->user();
        if (! $user instanceof User || in_array('admin_yayasan', $user->roles ?? [], true)) {
            return;
        }

        $teacher = $this->teacherForUser($user);
        if (in_array('guru_mapel', $user->roles ?? [], true) && $resource === 'questions') {
            $assignment = TeacherAssignment::query()
                ->where('teacher_id', $teacher->id)
                ->where('is_active', true)
                ->where('subject_id', $data['subject_id'] ?? null)
                ->when(isset($data['grade_id']), fn (Builder $query) => $query->whereHas('classroom', fn (Builder $classroomQuery) => $classroomQuery->where('grade_id', $data['grade_id'])))
                ->when(isset($data['semester_id']), fn (Builder $query) => $query->where('semester_id', $data['semester_id']))
                ->exists();
            abort_unless($assignment, 403, 'Soal hanya dapat dibuat untuk mata pelajaran, kelas, dan semester yang ditugaskan kepada Anda.');

            return;
        }

        if (in_array('guru_mapel', $user->roles ?? [], true) && $resource === 'subject-grades') {
            $assignment = TeacherAssignment::query()
                ->whereKey($data['teacher_assignment_id'] ?? null)
                ->where('teacher_id', $teacher->id)
                ->where('is_active', true)
                ->first();
            $enrollment = StudentEnrollment::query()->whereKey($data['student_enrollment_id'] ?? null)->where('status', 'active')->first();
            abort_unless($assignment !== null && $enrollment !== null && $assignment->classroom_id === $enrollment->classroom_id && $assignment->semester_id === $enrollment->semester_id, 403, 'Nilai hanya dapat diisi untuk santri pada mapel, kelas, dan semester penugasan Anda.');

            return;
        }

        if (in_array('wali_kelas', $user->roles ?? [], true) && in_array($resource, ['homeroom-records', 'student-assessments'], true)) {
            $assignment = HomeroomAssignment::query()
                ->where('teacher_id', $teacher->id)
                ->where('is_active', true)
                ->where('semester_id', $data['semester_id'] ?? null)
                ->whereHas('classroom.enrollments', fn (Builder $enrollmentQuery) => $enrollmentQuery->whereKey($data['student_enrollment_id'] ?? null)->where('status', 'active'))
                ->exists();
            abort_unless($assignment, 403, 'Penilaian hanya dapat diisi untuk santri di kelas wali dan semester yang ditugaskan kepada Anda.');
        }
    }

    private function teacherForUser(User $user): Teacher
    {
        $teacher = $user->teacher ?? Teacher::query()->where('email', $user->email)->first();
        abort_unless($teacher instanceof Teacher && $teacher->status === 'active', 403, 'Akun ini belum terhubung dengan data guru aktif. Hubungkan akun melalui menu Pengaturan Sistem.');

        return $teacher;
    }

    private function applyEnrollmentSemester(string $resource, array $data): array
    {
        if ($resource !== 'enrollments' || empty($data['semester_id'])) {
            return $data;
        }

        $semester = Semester::query()->findOrFail($data['semester_id']);
        $data['academic_year_id'] = $semester->academic_year_id;
        $data['started_on'] = $semester->starts_on?->toDateString();
        $data['ended_on'] = $semester->ends_on?->toDateString();

        return $data;
    }

    private function prepareUserData(string $resource, array $data): array
    {
        if ($resource !== 'users') {
            return $data;
        }

        $isAdmin = array_key_exists('is_admin', $data)
            ? filter_var($data['is_admin'], FILTER_VALIDATE_BOOLEAN)
            : in_array('admin_yayasan', $data['roles'] ?? [], true);
        $teacherId = $data['teacher_id'] ?? null;

        if ($teacherId !== null) {
            $teacher = Teacher::query()->whereKey($teacherId)->where('status', 'active')->first();
            if ($teacher === null) {
                throw ValidationException::withMessages(['teacher_id' => 'Pilih data guru yang masih aktif.']);
            }
            if (blank($teacher->email)) {
                throw ValidationException::withMessages(['teacher_id' => 'Tambahkan email pada data guru sebelum membuat akun.']);
            }

            $data['name'] = $teacher->name;
            $data['email'] = $teacher->email;
            $duplicateEmail = User::query()->where('email', $teacher->email)->when(isset($data['id']), fn (Builder $query) => $query->where('id', '!=', $data['id']))->exists();
            if ($duplicateEmail) {
                throw ValidationException::withMessages(['teacher_id' => 'Email guru sudah dipakai akun pengguna lain.']);
            }
        } elseif (! $isAdmin) {
            throw ValidationException::withMessages(['teacher_id' => 'Pilih data guru untuk membuat akun guru.']);
        }

        $data['roles'] = $isAdmin ? ['admin_yayasan'] : [];
        unset($data['is_admin']);

        return $data;
    }

    private function prepareQuestionData(Request $request, string $resource, array $data): array
    {
        $user = $request->user();
        if ($resource === 'questions' && $user instanceof User && in_array('guru_mapel', $user->roles ?? [], true)) {
            $data['teacher_id'] = $this->teacherForUser($user)->id;
        } elseif ($resource === 'questions' && empty($data['teacher_id'])) {
            $teacherIds = TeacherAssignment::query()
                ->where('subject_id', $data['subject_id'] ?? null)
                ->where('is_active', true)
                ->when(isset($data['grade_id']), fn (Builder $query) => $query->whereHas('classroom', fn (Builder $classroomQuery) => $classroomQuery->where('grade_id', $data['grade_id'])))
                ->when(isset($data['semester_id']), fn (Builder $query) => $query->where('semester_id', $data['semester_id']))
                ->distinct()
                ->pluck('teacher_id');
            if ($teacherIds->count() === 1) {
                $data['teacher_id'] = $teacherIds->first();
            }
        }

        return $data;
    }

    private function spec(string $resource): array
    {
        abort_unless(array_key_exists($resource, self::RESOURCES), 404, 'Modul tidak ditemukan.');

        return self::RESOURCES[$resource];
    }

    private function validatedData(Request $request, string $resource, array $spec, ?int $id): array
    {
        [, , $fieldRules, $required, $unique] = array_pad($spec, 5, []);
        $rules = [];

        foreach ($fieldRules as $field => $ruleString) {
            $rules[$field] = array_filter(explode('|', $ruleString), fn (string $rule): bool => $rule !== 'nullable');
            $rules[$field][] = $id === null
                ? (in_array($field, $required, true) ? 'required' : 'nullable')
                : 'sometimes';

            if (isset($unique[$field])) {
                $rules[$field][] = Rule::unique($unique[$field], $field)->ignore($id);
            }
        }

        if ($resource === 'users') {
            $rules['password'] = $id === null ? ['required', 'string', 'min:8'] : ['sometimes', 'nullable', 'string', 'min:8'];
        }

        $scopedUnique = match ($resource) {
            'semesters' => ['name' => ['table' => 'semesters', 'scope' => 'academic_year_id']],
            'grades' => ['name' => ['table' => 'grades', 'scope' => 'level_id']],
            'classrooms' => ['name' => ['table' => 'classrooms', 'scope' => ['academic_year_id', 'grade_id']]],
            default => [],
        };

        foreach ($scopedUnique as $field => $unique) {
            $rule = Rule::unique($unique['table'], $field);
            $scopes = (array) $unique['scope'];

            foreach ($scopes as $scope) {
                $scopeValue = $request->input($scope);
                if ($scopeValue === null && $id !== null) {
                    $scopeValue = $spec[0]::query()->whereKey($id)->value($scope);
                }
                if ($scopeValue !== null) {
                    $rule->where($scope, $scopeValue);
                }
            }

            $rules[$field][] = $rule->ignore($id);
        }

        if ($resource === 'student-assessments') {
            $rule = Rule::unique('student_assessments', 'name');
            foreach (['student_enrollment_id', 'semester_id', 'category'] as $scope) {
                $scopeValue = $request->input($scope);
                if ($scopeValue === null && $id !== null) {
                    $scopeValue = $spec[0]::query()->whereKey($id)->value($scope);
                }
                if ($scopeValue !== null) {
                    $rule->where($scope, $scopeValue);
                }
            }
            $rules['name'][] = $rule->ignore($id);
        }

        $offeringGradeId = $resource === 'subject-offerings'
            ? ($request->input('grade_id') ?? ($id ? SubjectOffering::query()->whereKey($id)->value('grade_id') : null))
            : null;

        if ($resource === 'subject-offerings' && $offeringGradeId !== null) {
            $rules['subject_id'][] = Rule::unique('subject_offerings', 'subject_id')
                ->where('grade_id', $offeringGradeId)
                ->ignore($id);
        }

        $data = $request->validate($rules);
        if ($resource === 'users' && $id !== null && blank($data['password'] ?? null)) {
            unset($data['password']);
        }
        if ($request->filled('expected_version')) {
            validator($request->only('expected_version'), ['expected_version' => 'integer|min:1'])->validate();
        }

        return $data;
    }

    private function searchColumns(string $resource): array
    {
        return match ($resource) {
            'academic-years', 'semesters', 'levels', 'grades', 'classrooms', 'subjects' => ['name'],
            'students' => ['name', 'student_number'],
            'teachers' => ['name', 'teacher_number', 'email'],
            'users' => ['name', 'email'],
            'enrollments' => ['status'],
            'teacher-assignments', 'homeroom-assignments' => [],
            'subject-grades' => ['component_name'],
            'student-assessments' => ['name', 'category'],
            'questions' => ['content', 'topic'],
            'homeroom-records', 'report-cards' => ['status'],
            default => [],
        };
    }

    private function validateContext(string $resource, array $data): void
    {
        $errors = [];

        if ($resource === 'questions' && ($data['type'] ?? null) === 'multiple_choice') {
            $options = is_array($data['options'] ?? null) ? $data['options'] : [];
            $labels = array_values(array_filter(array_map(
                fn (mixed $option): ?string => is_array($option) && isset($option['label']) ? (string) $option['label'] : null,
                $options,
            )));

            if (count($labels) < 2) {
                $errors['options'] = 'Soal pilihan ganda harus memiliki minimal dua pilihan jawaban.';
            }

            if (! in_array((string) ($data['answer_key'] ?? ''), $labels, true)) {
                $errors['answer_key'] = 'Pilih kunci jawaban dari pilihan yang tersedia.';
            }
        }

        if ($resource === 'enrollments' && isset($data['classroom_id'], $data['academic_year_id'])) {
            $classYearId = Classroom::query()->whereKey($data['classroom_id'])->value('academic_year_id');
            if ((int) $classYearId !== (int) $data['academic_year_id']) {
                $errors['academic_year_id'] = 'Tahun ajaran harus sama dengan tahun ajaran kelas.';
            }
        }

        if ($resource === 'subject-offerings' && ($data['is_active'] ?? true) && isset($data['grade_id'], $data['subject_id'])) {
            $subjectIsActive = Subject::query()->whereKey($data['subject_id'])->where('is_active', true)->exists();
            if (! $subjectIsActive) {
                $errors['subject_id'] = 'Mata pelajaran harus aktif sebelum ditawarkan ke kelas.';
            }
        }

        if ($resource === 'student-assessments' && isset($data['student_enrollment_id'], $data['semester_id'])) {
            $enrollmentYearId = StudentEnrollment::query()->whereKey($data['student_enrollment_id'])->value('academic_year_id');
            $semesterYearId = Semester::query()->whereKey($data['semester_id'])->value('academic_year_id');
            if ((int) $enrollmentYearId !== (int) $semesterYearId) {
                $errors['semester_id'] = 'Semester harus berasal dari tahun ajaran penempatan santri.';
            }
        }

        if (in_array($resource, ['teacher-assignments', 'homeroom-assignments', 'report-cards'], true) && isset($data['classroom_id'], $data['semester_id'])) {
            $classYearId = Classroom::query()->whereKey($data['classroom_id'])->value('academic_year_id');
            $semesterYearId = Semester::query()->whereKey($data['semester_id'])->value('academic_year_id');
            if ((int) $classYearId !== (int) $semesterYearId) {
                $errors['semester_id'] = 'Semester harus berasal dari tahun ajaran kelas.';
            }
        }

        if ($resource === 'teacher-assignments' && ($data['is_active'] ?? true) && isset($data['classroom_id'], $data['subject_id'])) {
            $gradeId = Classroom::query()->whereKey($data['classroom_id'])->value('grade_id');
            $isOffered = SubjectOffering::query()
                ->where('grade_id', $gradeId)
                ->where('subject_id', $data['subject_id'])
                ->where('is_active', true)
                ->exists();

            if (! $isOffered) {
                $errors['subject_id'] = 'Tawarkan mata pelajaran ini ke tingkat kelas sebelum membuat penugasan guru.';
            }
        }

        if (in_array($resource, ['teacher-assignments', 'homeroom-assignments'], true) && ($data['is_active'] ?? true) && isset($data['teacher_id'])) {
            $teacherIsActive = Teacher::query()->whereKey($data['teacher_id'])->where('status', 'active')->exists();
            if (! $teacherIsActive) {
                $errors['teacher_id'] = 'Penugasan hanya dapat diberikan kepada guru aktif.';
            }
        }

        if ($resource === 'subject-grades' && isset($data['student_enrollment_id'], $data['teacher_assignment_id'])) {
            $enrollment = StudentEnrollment::query()->find($data['student_enrollment_id']);
            $assignment = TeacherAssignment::query()->with('semester')->find($data['teacher_assignment_id']);
            $enrollmentGradeId = $enrollment?->classroom?->grade_id;
            $assignmentGradeId = $assignment?->classroom?->grade_id;
            if ($enrollment && $assignment && (int) $enrollmentGradeId !== (int) $assignmentGradeId) {
                $errors['teacher_assignment_id'] = 'Penugasan mata pelajaran harus untuk kelas santri yang dipilih.';
            }
            if ($enrollment && $assignment && (int) $enrollment->academic_year_id !== (int) $assignment->semester->academic_year_id) {
                $errors['teacher_assignment_id'] = 'Penugasan harus berada pada tahun ajaran penempatan santri.';
            }
        }

        if ($resource === 'homeroom-records' && isset($data['student_enrollment_id'], $data['semester_id'])) {
            $enrollmentYearId = StudentEnrollment::query()->whereKey($data['student_enrollment_id'])->value('academic_year_id');
            $semesterYearId = Semester::query()->whereKey($data['semester_id'])->value('academic_year_id');
            if ((int) $enrollmentYearId !== (int) $semesterYearId) {
                $errors['semester_id'] = 'Semester harus berada pada tahun ajaran penempatan santri.';
            }
        }

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }
    }

    private function audit(string $resource, int $id, string $action, ?array $before, ?array $after): void
    {
        AuditLog::query()->create([
            'user_id' => auth()->id(),
            'action' => $action,
            'entity_type' => $resource,
            'entity_id' => $id,
            'before' => $before,
            'after' => $after,
        ]);
    }
}
