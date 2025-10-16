
// Fix: Removed invalid file header.
import React, { useState, useMemo, useCallback } from 'react';
import { UserRole, TimetableEntry, PopulatedTimetableEntry, MergeInfo } from '../types';
import { useTimetable } from '../hooks/useTimetable';
import EditEntryModal from './EditEntryModal';
import Select from './common/Select';
// Fix: Add PERIODS to the import from constants.
import { DAYS_OF_WEEK, PERIODS } from '../constants';
import MultiClassTimetableView from './MultiClassTimetableView';
import Button from './common/Button';
import { generateTimetablePdf } from '../utils/pdfGenerator';
import ProfessorScheduleView from './ProfessorScheduleView';

interface MasterTimetableTabProps extends ReturnType<typeof useTimetable> {
    currentUserRole: UserRole;
}
type CellIdentifier = { year: number, row: number, col: number };

interface TimetableHeaderProps {
    headerText: string;
    subHeaderText: string;
    onHeaderTextChange: (newText: string) => void;
    onSubHeaderTextChange: (newText: string) => void;
    isEditable: boolean;
}

const TimetableHeader: React.FC<TimetableHeaderProps> = ({
    headerText,
    subHeaderText,
    onHeaderTextChange,
    onSubHeaderTextChange,
    isEditable
}) => {
    const editableClasses = isEditable 
        ? 'focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:bg-indigo-50 rounded-md px-2 py-1 transition-all' 
        : '';
    const hoverClasses = isEditable ? 'hover:bg-slate-100 cursor-text' : '';

    return (
        <div className="text-center my-6 border-b-2 border-slate-200 pb-4">
            <h2 
                contentEditable={isEditable}
                suppressContentEditableWarning={true}
                onBlur={(e) => onHeaderTextChange(e.currentTarget.innerText)}
                className={`text-2xl font-bold text-slate-800 ${editableClasses} ${hoverClasses}`}
            >
                {headerText}
            </h2>
            <p 
                contentEditable={isEditable}
                suppressContentEditableWarning={true}
                onBlur={(e) => onSubHeaderTextChange(e.currentTarget.innerText)}
                className={`text-lg text-slate-600 mt-1 ${editableClasses} ${hoverClasses}`}
            >
                {subHeaderText}
            </p>
        </div>
    );
};


interface TimetableFooterProps {
    line1: string;
    line2: string;
    onLine1Change: (newText: string) => void;
    onLine2Change: (newText: string) => void;
    isEditable: boolean;
}

const TimetableFooter: React.FC<TimetableFooterProps> = ({ line1, line2, onLine1Change, onLine2Change, isEditable }) => {
    const editableClasses = isEditable 
        ? 'focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:bg-indigo-50 rounded-md px-2 transition-all' 
        : '';
    const hoverClasses = isEditable ? 'hover:bg-slate-100 cursor-text' : '';

    return (
        <div className="mt-12">
            <hr className="border-slate-200 mb-8" />
            <div className="h-20"></div> {/* Space for signature */}
            <div className="text-right">
                <p 
                    contentEditable={isEditable}
                    suppressContentEditableWarning={true}
                    onBlur={(e) => onLine1Change(e.currentTarget.innerText)}
                    className={`font-semibold text-slate-800 inline-block ${editableClasses} ${hoverClasses}`}
                >
                    {line1}
                </p>
                <p 
                    contentEditable={isEditable}
                    suppressContentEditableWarning={true}
                    onBlur={(e) => onLine2Change(e.currentTarget.innerText)}
                    className={`text-slate-600 block ${editableClasses} ${hoverClasses}`}
                >
                    {line2}
                </p>
            </div>
        </div>
    );
};


const MasterTimetableTab: React.FC<MasterTimetableTabProps> = (props) => {
    const {
        masterTimetable,
        classes,
        subjects,
        professors,
        periodTimes,
        mergedCells,
        handleMergeCells,
        handleUnmergeCell,
        handleUpdateEntry,
        handleAddEntry,
        handleRemoveEntry,
        handlePeriodTimeChange,
        currentUserRole,
        handleAddWeeklyEntry,
        handleUpdateWeeklyEntry,
        handleRemoveWeeklyEntry,
    } = props;
    
    const [viewMode, setViewMode] = useState('all'); // 'all' or a professor's ID
    const [selectedDay, setSelectedDay] = useState<string>(DAYS_OF_WEEK[0]);
    const [editingEntry, setEditingEntry] = useState<Partial<TimetableEntry> | null>(null);
    const [selectedCells, setSelectedCells] = useState<CellIdentifier[]>([]);
    
    // Editable Header/Footer State
    const [headerText, setHeaderText] = useState('Govt. Graduate College Chunian');
    const [subHeaderText, setSubHeaderText] = useState('Intermediate time table');
    const [footerTextLine1, setFooterTextLine1] = useState('principal,');
    const [footerTextLine2, setFooterTextLine2] = useState('govt. graduate college chunian');


    const isEditable = currentUserRole === UserRole.ADMIN;
    const isWeeklyMode = viewMode !== 'all';

    const allPopulatedTimetable = useMemo((): PopulatedTimetableEntry[] => {
        return masterTimetable
            .map(entry => {
                const classInfo = classes.find(c => c.id === entry.classId);
                // An entry must belong to a class to be valid
                if (!classInfo) return null;

                const subjectInfo = entry.subjectId ? subjects.find(s => s.id === entry.subjectId) : undefined;
                const professorInfo = entry.profId ? professors.find(p => p.id === entry.profId) : undefined;
                
                return { 
                  ...entry, 
                  class: classInfo, 
                  subject: subjectInfo, 
                  professor: professorInfo 
                };
            })
            // Fix: The type predicate `p is PopulatedTimetableEntry` was causing a complex type inference error.
            // Using .filter(Boolean) with a type assertion is a common and effective workaround for this kind of issue.
            .filter(Boolean) as PopulatedTimetableEntry[];
    }, [masterTimetable, classes, subjects, professors]);

    const firstYearClasses = useMemo(() => classes.filter(c => c.year === 1), [classes]);
    const secondYearClasses = useMemo(() => classes.filter(c => c.year === 2), [classes]);

    const handleDownloadPdf = () => {
        const timetableForDay = allPopulatedTimetable.filter(e => e.day === selectedDay);
        // This function would need to be updated to handle two separate tables if desired
        generateTimetablePdf(selectedDay, classes, timetableForDay, periodTimes);
    };

    const professorOptions = [
        { value: 'all', label: 'All Professors View' },
        ...professors.map(p => ({ value: p.id, label: p.name }))
    ];

    const handleEdit = (entry: TimetableEntry) => {
        if (!isEditable) return;
        setEditingEntry(entry);
    };

    const handleAdd = (period: number, contextId: string) => { // contextId is classId or profId
        if (!isEditable) return;
        if (isWeeklyMode) {
            setEditingEntry({ period, profId: contextId });
        } else {
            setEditingEntry({ day: selectedDay, period, classId: contextId });
        }
    };

     // --- Merging Logic ---
    const handleCellSelect = useCallback((e: React.MouseEvent, year: number, row: number, col: number) => {
        const cellIdentifier = { year, row, col };
        if (e.ctrlKey || e.metaKey) {
            setSelectedCells(prev => 
                prev.some(c => c.year === year && c.row === row && c.col === col)
                ? prev.filter(c => !(c.year === year && c.row === row && c.col === col))
                : [...prev, cellIdentifier]
            );
        } else {
            setSelectedCells([cellIdentifier]);
        }
    }, []);

    const isSelectionMergeable = useMemo(() => {
        if (selectedCells.length < 2) return false;
        
        const firstCell = selectedCells[0];
        if (selectedCells.some(c => c.year !== firstCell.year)) return false; // Must be in the same table

        const rows = selectedCells.map(c => c.row);
        const cols = selectedCells.map(c => c.col);
        const minRow = Math.min(...rows);
        const maxRow = Math.max(...rows);
        const minCol = Math.min(...cols);
        const maxCol = Math.max(...cols);
        
        const expectedCount = (maxRow - minRow + 1) * (maxCol - minCol + 1);
        if (selectedCells.length !== expectedCount) return false; // Must form a solid rectangle

        // Check if any selected cell is already part of a merge
        return !selectedCells.some(cell => 
            mergedCells.some(m => 
                m.year === cell.year && 
                cell.row >= m.startRow && cell.row < m.startRow + m.rowSpan &&
                cell.col >= m.startCol && cell.col < m.startCol + m.colSpan
            )
        );
    }, [selectedCells, mergedCells]);
    
    const singleSelectedCellMergeInfo = useMemo(() => {
        if (selectedCells.length !== 1) return null;
        const cell = selectedCells[0];
        return mergedCells.find(m => 
            m.year === cell.year && 
            cell.row >= m.startRow && cell.row < m.startRow + m.rowSpan &&
            cell.col >= m.startCol && cell.col < m.startCol + m.colSpan
        );
    }, [selectedCells, mergedCells]);

    const handleMergeClick = () => {
        if (!isSelectionMergeable) return;
        const firstCell = selectedCells[0];
        const rows = selectedCells.map(c => c.row);
        const cols = selectedCells.map(c => c.col);
        
        const mergeInfo: MergeInfo = {
            year: firstCell.year,
            startRow: Math.min(...rows),
            startCol: Math.min(...cols),
            rowSpan: Math.max(...rows) - Math.min(...rows) + 1,
            colSpan: Math.max(...cols) - Math.min(...cols) + 1,
        };
        handleMergeCells(mergeInfo);
        setSelectedCells([]);
    };

    const handleUnmergeClick = () => {
        if (!singleSelectedCellMergeInfo) return;
        const { year, startRow, startCol } = singleSelectedCellMergeInfo;
        handleUnmergeCell(year, startRow, startCol);
        setSelectedCells([]);
    }

    const closeModals = () => {
        setEditingEntry(null);
    }

    return (
        <div className="space-y-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                    <h2 className="text-xl font-bold text-slate-700">Master Timetable</h2>
                    <Select
                        id="prof-filter"
                        value={viewMode}
                        onChange={(e) => setViewMode(e.target.value)}
                        options={professorOptions}
                        className="w-48"
                    />
                </div>
                {viewMode === 'all' && (
                    <div className="flex items-center space-x-4">
                         <Select
                            id="day-filter"
                            value={selectedDay}
                            onChange={(e) => setSelectedDay(e.target.value)}
                            options={DAYS_OF_WEEK.map(d => ({ value: d, label: d }))}
                            className="w-48"
                        />
                        <div className="flex items-center space-x-2">
                             {isSelectionMergeable && <Button onClick={handleMergeClick}>Merge Cells</Button>}
                             {singleSelectedCellMergeInfo && <Button onClick={handleUnmergeClick} variant="secondary">Unmerge Cell</Button>}
                             <Button onClick={handleDownloadPdf}>Download Timetable</Button>
                        </div>
                    </div>
                )}
            </div>
            
            {viewMode === 'all' ? (
                 <div className="space-y-12">
                     <div>
                        <TimetableHeader 
                            headerText={headerText}
                            subHeaderText={subHeaderText}
                            onHeaderTextChange={setHeaderText}
                            onSubHeaderTextChange={setSubHeaderText}
                            isEditable={isEditable}
                        />
                        <h3 className="text-xl font-bold text-slate-700 mb-4 text-center">1st Year Timetable</h3>
                        <MultiClassTimetableView
                            year={1}
                            classes={firstYearClasses}
                            timetableData={allPopulatedTimetable.filter(e => e.day === selectedDay)}
                            periodTimes={periodTimes}
                            isEditable={isEditable}
                            onAddClick={handleAdd}
                            onEntryClick={handleEdit}
                            onPeriodTimeChange={handlePeriodTimeChange}
                            onEntryDrop={handleUpdateEntry}
                            mergedCells={mergedCells.filter(m => m.year === 1)}
                            selectedCells={selectedCells.filter(c => c.year === 1)}
                            onCellSelect={handleCellSelect}
                        />
                        <TimetableFooter 
                            line1={footerTextLine1}
                            line2={footerTextLine2}
                            onLine1Change={setFooterTextLine1}
                            onLine2Change={setFooterTextLine2}
                            isEditable={isEditable}
                        />
                     </div>
                      <div>
                        <TimetableHeader 
                            headerText={headerText}
                            subHeaderText={subHeaderText}
                            onHeaderTextChange={setHeaderText}
                            onSubHeaderTextChange={setSubHeaderText}
                            isEditable={isEditable}
                        />
                        <h3 className="text-xl font-bold text-slate-700 mb-4 text-center">2nd Year Timetable</h3>
                        <MultiClassTimetableView
                             year={2}
                            classes={secondYearClasses}
                            timetableData={allPopulatedTimetable.filter(e => e.day === selectedDay)}
                            periodTimes={periodTimes}
                            isEditable={isEditable}
                            onAddClick={handleAdd}
                            onEntryClick={handleEdit}
                            onPeriodTimeChange={handlePeriodTimeChange}
                            onEntryDrop={handleUpdateEntry}
                            mergedCells={mergedCells.filter(m => m.year === 2)}
                            selectedCells={selectedCells.filter(c => c.year === 2)}
                            onCellSelect={handleCellSelect}
                        />
                        <TimetableFooter 
                             line1={footerTextLine1}
                             line2={footerTextLine2}
                             onLine1Change={setFooterTextLine1}
                             onLine2Change={setFooterTextLine2}
                             isEditable={isEditable}
                        />
                     </div>
                 </div>
            ) : (
                <ProfessorScheduleView
                    professor={professors.find(p => p.id === viewMode)!}
                    timetable={allPopulatedTimetable.filter(e => e.professor?.id === viewMode)}
                    isEditable={isEditable}
                    onEdit={handleEdit}
                    onAdd={handleAdd}
                />
            )}

            {editingEntry && (
                <EditEntryModal
                    isOpen={!!editingEntry}
                    onClose={closeModals}
                    // Daily handlers
                    onSave={handleUpdateEntry}
                    onAdd={handleAddEntry}
                    onRemove={handleRemoveEntry}
                    // Weekly handlers
                    onSaveWeekly={handleUpdateWeeklyEntry}
                    onAddWeekly={handleAddWeeklyEntry}
                    onRemoveWeekly={handleRemoveWeeklyEntry}
                    isWeeklyMode={isWeeklyMode}
                    entryData={editingEntry}
                    subjects={subjects}
                    professors={professors}
                    classes={classes}
                />
            )}
        </div>
    );
};

export default MasterTimetableTab;
