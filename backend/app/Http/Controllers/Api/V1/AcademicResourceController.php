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
use App\Models\StudentEnrollment;
use App\Models\StudentSubjectGrade;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherAssignment;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AcademicResourceController extends Controller
{
    private const RESOURCES = [
        'academic-years' => [AcademicYear::class, ['semesters', 'classrooms'], ['name' => 'string|max:100', 'starts_on' => 'date|nullable', 'ends_on' => 'date|nullable', 'is_active' => 'boolean'], ['name'], ['name' => 'academic_years']],
        'semesters' => [Semester::class, ['academicYear'], ['academic_year_id' => 'integer|exists:academic_years,id', 'name' => 'string|max:100', 'starts_on' => 'date|nullable', 'ends_on' => 'date|nullable', 'is_active' => 'boolean'], ['academic_year_id', 'name']],
        'levels' => [Level::class, ['grades'], ['name' => 'string|max:80', 'sort_order' => 'integer|min:0', 'is_active' => 'boolean'], ['name'], ['name' => 'levels']],
        'grades' => [Grade::class, ['level'], ['level_id' => 'integer|exists:levels,id', 'name' => 'string|max:80', 'sort_order' => 'integer|min:0', 'is_active' => 'boolean'], ['level_id', 'name']],
        'classrooms' => [Classroom::class, ['academicYear', 'grade.level'], ['academic_year_id' => 'integer|exists:academic_years,id', 'grade_id' => 'integer|exists:grades,id', 'name' => 'string|max:100', 'is_active' => 'boolean'], ['academic_year_id', 'grade_id', 'name']],
        'students' => [Student::class, ['enrollments.classroom.grade.level'], ['student_number' => 'string|max:80|nullable', 'name' => 'string|max:160', 'date_of_birth' => 'date|nullable', 'status' => 'in:active,inactive'], ['name'], ['student_number' => 'students']],
        'teachers' => [Teacher::class, ['assignments.classroom', 'assignments.subject', 'homeroomAssignments.classroom'], ['teacher_number' => 'string|max:80|nullable', 'name' => 'string|max:160', 'email' => 'email|max:190|nullable', 'phone' => 'string|max:50|nullable', 'status' => 'in:active,inactive'], ['name'], ['teacher_number' => 'teachers']],
        'subjects' => [Subject::class, ['assignments.classroom', 'assignments.semester'], ['code' => 'string|max:60|nullable', 'name' => 'string|max:160', 'is_active' => 'boolean'], ['name'], ['code' => 'subjects']],
        'enrollments' => [StudentEnrollment::class, ['student', 'classroom.grade.level', 'academicYear'], ['student_id' => 'integer|exists:students,id', 'classroom_id' => 'integer|exists:classrooms,id', 'academic_year_id' => 'integer|exists:academic_years,id', 'status' => 'in:active,inactive', 'started_on' => 'date|nullable', 'ended_on' => 'date|nullable'], ['student_id', 'classroom_id', 'academic_year_id']],
        'teacher-assignments' => [TeacherAssignment::class, ['teacher', 'classroom.grade.level', 'subject', 'semester.academicYear'], ['teacher_id' => 'integer|exists:teachers,id', 'classroom_id' => 'integer|exists:classrooms,id', 'subject_id' => 'integer|exists:subjects,id', 'semester_id' => 'integer|exists:semesters,id', 'is_active' => 'boolean'], ['teacher_id', 'classroom_id', 'subject_id', 'semester_id']],
        'homeroom-assignments' => [HomeroomAssignment::class, ['teacher', 'classroom.grade.level', 'semester.academicYear'], ['teacher_id' => 'integer|exists:teachers,id', 'classroom_id' => 'integer|exists:classrooms,id', 'semester_id' => 'integer|exists:semesters,id', 'is_active' => 'boolean'], ['teacher_id', 'classroom_id', 'semester_id']],
        'subject-grades' => [StudentSubjectGrade::class, ['enrollment.student', 'assignment.teacher', 'assignment.subject', 'assignment.classroom'], ['student_enrollment_id' => 'integer|exists:student_enrollments,id', 'teacher_assignment_id' => 'integer|exists:teacher_assignments,id', 'component_name' => 'string|max:100', 'raw_score' => 'numeric|nullable', 'note' => 'string|max:2000|nullable'], ['student_enrollment_id', 'teacher_assignment_id', 'component_name']],
        'homeroom-records' => [HomeroomRecord::class, ['enrollment.student', 'enrollment.classroom', 'semester'], ['student_enrollment_id' => 'integer|exists:student_enrollments,id', 'semester_id' => 'integer|exists:semesters,id', 'personality_assessments' => 'array|nullable', 'attendance_summary' => 'array|nullable', 'development_notes' => 'string|max:5000|nullable'], ['student_enrollment_id', 'semester_id']],
        'report-cards' => [ReportCard::class, ['classroom.grade.level', 'semester.academicYear', 'statusHistories'], ['classroom_id' => 'integer|exists:classrooms,id', 'semester_id' => 'integer|exists:semesters,id', 'status' => 'in:draft', 'review_note' => 'string|max:2000|nullable'], ['classroom_id', 'semester_id']],
        'questions' => [Question::class, ['subject', 'grade.level', 'semester.academicYear'], ['subject_id' => 'integer|exists:subjects,id|nullable', 'grade_id' => 'integer|exists:grades,id|nullable', 'semester_id' => 'integer|exists:semesters,id|nullable', 'type' => 'in:multiple_choice,short_answer,essay', 'topic' => 'string|max:160|nullable', 'content' => 'string|max:10000', 'options' => 'array|nullable', 'answer_key' => 'string|max:5000|nullable'], ['type', 'content']],
    ];

    public function index(Request $request, string $resource): JsonResponse
    {
        $spec = $this->spec($resource);
        /** @var class-string<Model> $modelClass */
        $modelClass = $spec[0];
        $query = $modelClass::query()->with($spec[1]);

        if ($search = trim((string) $request->query('q', ''))) {
            $columns = $this->searchColumns($resource);
            $query->where(function ($nested) use ($columns, $search): void {
                foreach ($columns as $index => $column) {
                    $method = $index === 0 ? 'where' : 'orWhere';
                    $nested->{$method}($column, 'like', '%'.$search.'%');
                }
            });
        }

        foreach (['academic_year_id', 'semester_id', 'level_id', 'grade_id', 'classroom_id', 'teacher_id', 'student_id', 'status'] as $filter) {
            if ($request->filled($filter) && in_array($filter, array_keys((new $modelClass)->getFillable()), true)) {
                $query->where($filter, $request->query($filter));
            }
        }

        $pageSize = min(max($request->integer('per_page', 25), 1), 100);

        return response()->json($query->orderByDesc('id')->paginate($pageSize));
    }

    public function show(string $resource, int $id): JsonResponse
    {
        $spec = $this->spec($resource);
        $model = $spec[0]::with($spec[1])->findOrFail($id);

        return response()->json(['data' => $model]);
    }

    public function store(Request $request, string $resource): JsonResponse
    {
        $spec = $this->spec($resource);
        $data = $this->validatedData($request, $resource, $spec, null);
        $this->validateContext($resource, $data);

        $model = DB::transaction(function () use ($spec, $data, $resource): Model {
            $created = $spec[0]::create($data);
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
        $spec = $this->spec($resource);
        $model = $spec[0]::query()->findOrFail($id);
        $data = $this->validatedData($request, $resource, $spec, $id);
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
            $this->audit($resource, $locked->id, 'updated', $before, $locked->fresh()->toArray());

            return $locked->fresh()->load($spec[1]);
        });

        return response()->json(['data' => $updated]);
    }

    public function destroy(string $resource, int $id): JsonResponse
    {
        $spec = $this->spec($resource);
        $model = $spec[0]::query()->findOrFail($id);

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

        $data = $request->validate($rules);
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
            'enrollments' => ['status'],
            'teacher-assignments', 'homeroom-assignments' => [],
            'subject-grades' => ['component_name'],
            'questions' => ['content', 'topic'],
            'homeroom-records', 'report-cards' => ['status'],
            default => [],
        };
    }

    private function validateContext(string $resource, array $data): void
    {
        $errors = [];

        if ($resource === 'enrollments' && isset($data['classroom_id'], $data['academic_year_id'])) {
            $classYearId = Classroom::query()->whereKey($data['classroom_id'])->value('academic_year_id');
            if ((int) $classYearId !== (int) $data['academic_year_id']) {
                $errors['academic_year_id'] = 'Tahun ajaran harus sama dengan tahun ajaran kelas.';
            }
        }

        if (in_array($resource, ['teacher-assignments', 'homeroom-assignments', 'report-cards'], true) && isset($data['classroom_id'], $data['semester_id'])) {
            $classYearId = Classroom::query()->whereKey($data['classroom_id'])->value('academic_year_id');
            $semesterYearId = Semester::query()->whereKey($data['semester_id'])->value('academic_year_id');
            if ((int) $classYearId !== (int) $semesterYearId) {
                $errors['semester_id'] = 'Semester harus berasal dari tahun ajaran kelas.';
            }
        }

        if ($resource === 'subject-grades' && isset($data['student_enrollment_id'], $data['teacher_assignment_id'])) {
            $enrollment = StudentEnrollment::query()->find($data['student_enrollment_id']);
            $assignment = TeacherAssignment::query()->with('semester')->find($data['teacher_assignment_id']);
            if ($enrollment && $assignment && (int) $enrollment->classroom_id !== (int) $assignment->classroom_id) {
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
