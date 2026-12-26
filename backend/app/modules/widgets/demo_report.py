from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from app.core.content_loader import LocalizedText

EventSeverity = Literal["normal", "warning", "error"]


class ReportPreviewEvent(BaseModel):
    id: str
    timeLabel: str
    timeSeconds: float = Field(..., ge=0.0)
    severity: EventSeverity
    title: LocalizedText
    observation: LocalizedText
    impactPoints: int | None = None
    drill: LocalizedText
    reviewNote: LocalizedText
    appealable: bool = False


class ReportPreviewDimension(BaseModel):
    key: str
    name: LocalizedText
    score: int = Field(..., ge=0, le=100)
    summary: LocalizedText


class ReportPreviewResponse(BaseModel):
    widget: str = "report-preview"
    taskName: LocalizedText
    overallScore: int = Field(..., ge=0, le=100)
    deltaLabel: str
    durationSeconds: float = Field(..., gt=0.0)
    durationLabel: LocalizedText
    statusBadge: LocalizedText
    confidenceLevel: Literal["high", "medium", "low"]
    confidenceLabel: LocalizedText
    confidenceNotice: LocalizedText
    focusTitle: LocalizedText
    focusSummary: LocalizedText
    events: list[ReportPreviewEvent]
    dimensions: list[ReportPreviewDimension]


def build_report_preview() -> ReportPreviewResponse:
    """Return a clean, anonymized bilingual sample report for the storefront showcase."""
    return ReportPreviewResponse(
        widget="report-preview",
        taskName=LocalizedText(
            en="Simple Suturing Practice",
            zh="简单间断缝合练习",
        ),
        overallScore=74,
        deltaLabel="+6",
        durationSeconds=102.0,
        durationLabel=LocalizedText(en="1m 42s", zh="1分42秒"),
        statusBadge=LocalizedText(en="Pending Instructor Review", zh="待教师复核"),
        confidenceLevel="medium",
        confidenceLabel=LocalizedText(en="Medium Confidence", zh="中等置信度"),
        confidenceNotice=LocalizedText(
            en="Brief hand occlusion occurred during needle passing; borderline deductions are flagged for instructor verification.",
            zh="穿针瞬间存在短暂手部遮挡，系统已自动标注置信度边界并提示教师复核确认。",
        ),
        focusTitle=LocalizedText(
            en="Stabilize first-pass needle threading",
            zh="优先改进：提升首次穿针稳定性",
        ),
        focusSummary=LocalizedText(
            en="A failed first pass and a mid-procedure pause account for most deducted points. Tap any moment below to inspect the evidence.",
            zh="首次穿针退回与操作中段停顿占本次主要扣分。点击下方时间轴节点，查看对应证据、练习法与复核机制。",
        ),
        events=[
            ReportPreviewEvent(
                id="ev-wrong-tool",
                timeLabel="0:03",
                timeSeconds=3.0,
                severity="error",
                title=LocalizedText(
                    en="Wrong instrument in left hand",
                    zh="左手拿错器械",
                ),
                observation=LocalizedText(
                    en="Scissors were picked up initially instead of tissue forceps before being swapped at 0:05.",
                    zh="开局误拿剪刀而非组织镊，2 秒后（0:05）自行更换为正确器械。",
                ),
                impactPoints=5,
                drill=LocalizedText(
                    en="Arrange instruments in a fixed left-to-right order and name each tool before grasping.",
                    zh="按固定顺序摆放器械，每次拿起前默念器械名称形成肌肉记忆。",
                ),
                reviewNote=LocalizedText(
                    en="Students can appeal if the tool choice was intentional; instructors replay the exact 0:03 clip to decide.",
                    zh="如对判定存疑，学生可针对此节点发起申诉，教师一键跳至 0:03 片段裁决调分。",
                ),
                appealable=True,
            ),
            ReportPreviewEvent(
                id="ev-threading-retry",
                timeLabel="0:26",
                timeSeconds=26.0,
                severity="warning",
                title=LocalizedText(
                    en="Needle threading retry",
                    zh="穿针未一次通过，出现重试",
                ),
                observation=LocalizedText(
                    en="First entry withdrew after slight wrist drift; immediate second pass succeeded smoothly at 0:35.",
                    zh="首次进针对准时手腕轻微晃动并退回，随后立即重试并于 0:35 顺利穿过。",
                ),
                impactPoints=7,
                drill=LocalizedText(
                    en="Anchor both wrists gently on the pad edge, set the needle perpendicular to tissue, then rotate through in one arc.",
                    zh="双手手腕轻贴练习垫边缘稳固支点，进针前保持 90° 对准，顺针弧一次旋转穿过。",
                ),
                reviewNote=LocalizedText(
                    en="Retry attempts are grouped into one continuous threading phase so timelines stay uncluttered.",
                    zh="紧邻的重试归入同一连续穿针阶段，避免时间轴碎片化，便于教学回看。",
                ),
                appealable=True,
            ),
            ReportPreviewEvent(
                id="ev-knot-tying",
                timeLabel="0:45",
                timeSeconds=45.0,
                severity="normal",
                title=LocalizedText(
                    en="Instrument knot tying sequence",
                    zh="器械打结序列稳定完成",
                ),
                observation=LocalizedText(
                    en="Three consecutive throws laid flat with alternating pull directions between 0:45 and 1:02.",
                    zh="0:45 至 1:02 连续完成三次绕线成结，拉线方向交替规范、线结平整。",
                ),
                impactPoints=None,
                drill=LocalizedText(
                    en="Maintain this consistent tension control while gradually shortening the transition from threading to tying.",
                    zh="继续保持当前拉结张力与交替方向，可进一步缩短穿针结束到起结的衔接时间。",
                ),
                reviewNote=LocalizedText(
                    en="Positive milestones are preserved alongside deductions so feedback reinforces correct technique.",
                    zh="系统同时保留规范操作锚点，不只挑错，也明确肯定稳定掌握的动作。",
                ),
                appealable=False,
            ),
            ReportPreviewEvent(
                id="ev-pause",
                timeLabel="1:18",
                timeSeconds=78.0,
                severity="warning",
                title=LocalizedText(
                    en="Extended pause before final trim",
                    zh="收尾剪线前停顿偏长",
                ),
                observation=LocalizedText(
                    en="1.6-second idle hesitation detected from wrist velocity drop and stationary frame window.",
                    zh="结合画面与手部运动停滞窗口识别出 1.6 秒犹豫停顿，影响整体流程连贯性。",
                ),
                impactPoints=4,
                drill=LocalizedText(
                    en="Anticipate the final suture-trim handover before tightening the third throw to eliminate dead time.",
                    zh="在拉紧第三个结前提前预判剪线交接动作，减少步骤切换间的无效停顿。",
                ),
                reviewNote=LocalizedText(
                    en="Pause thresholds can be calibrated per course level, with instructors retaining final grading authority.",
                    zh="停顿阈值可按年级课程分级配置，最终得分与评语始终由带教教师把关。",
                ),
                appealable=True,
            ),
        ],
        dimensions=[
            ReportPreviewDimension(
                key="efficiency",
                name=LocalizedText(en="Efficiency", zh="操作效率"),
                score=71,
                summary=LocalizedText(
                    en="Steady overall pace with one avoidable hesitation window before finishing.",
                    zh="整体节奏稳定，收尾切换前存在一次可优化的停顿。",
                ),
            ),
            ReportPreviewDimension(
                key="accuracy",
                name=LocalizedText(en="Accuracy", zh="进针准确性"),
                score=72,
                summary=LocalizedText(
                    en="Second threading pass aligned cleanly; first-pass wrist stability needs reinforcement.",
                    zh="二次穿针对准到位，首次进针前的手腕稳定性仍需巩固。",
                ),
            ),
            ReportPreviewDimension(
                key="procedural_flow",
                name=LocalizedText(en="Procedural Flow", zh="流程规范"),
                score=78,
                summary=LocalizedText(
                    en="Clear phase ordering from setup to knot completion with rapid self-correction.",
                    zh="准备、穿针到打结步骤顺序清晰，出现偏差后能迅速纠偏。",
                ),
            ),
            ReportPreviewDimension(
                key="safety",
                name=LocalizedText(en="Safety", zh="器械与操作安全"),
                score=76,
                summary=LocalizedText(
                    en="Zero needle drops; initial wrong-instrument pickup was corrected within two seconds.",
                    zh="全程无掉针，开局器械拿错在 2 秒内即完成纠正。",
                ),
            ),
            ReportPreviewDimension(
                key="product_quality",
                name=LocalizedText(en="Product Quality", zh="成品质量"),
                score=73,
                summary=LocalizedText(
                    en="Three flat alternating throws achieved a secure square knot with consistent tension.",
                    zh="三道交替方结拉平紧实，线结一致性表现良好。",
                ),
            ),
        ],
    )
